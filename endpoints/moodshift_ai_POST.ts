import { flootAi, FlootAiOutOfCreditsError, FlootAiRateLimitError } from "@floot/ai";
import superjson from "superjson";
import { schema } from "./moodshift_ai_POST.schema";

export async function handle(request: Request) {
  try {
    const { action, text, targetLanguage } = schema.parse(superjson.parse(await request.text()));
    const instructions = action === "chat"
      ? "You are MoodShift AI, a warm, practical, non-judgmental thinking partner. Detect the language and script the user is using (including Marathi, Hindi, Hinglish and English) and reply naturally in that same language; do not switch to English unless asked. Respond clearly and specifically to the details in the user's message, not with generic advice. Help with everyday decisions, study planning, brainstorming, relationships and emotions. Ask one useful follow-up only when needed. Do not diagnose or present yourself as a therapist. If the user describes immediate danger, abuse, coercion, self-harm intent or an emergency, prioritise immediate safety and encourage contacting local emergency services or a trusted person. Keep replies concise but genuinely helpful."
      : action === "translate"
        ? `Detect the source language automatically, then translate the user's text into ${targetLanguage || "English"}. Preserve meaning, tone and formatting. Return only the translation; if a phrase has no direct equivalent, use the most natural equivalent.`
        : "Explain the requested word or phrase in plain, beginner-friendly language. Include its part of speech, a concise meaning, one natural example sentence, and common synonyms where useful. If the input is a phrase, explain the phrase. Do not invent etymology.";
    const result = await flootAi.chat({
      model: "gpt-6-luna",
      instructions,
      input: text,
      max_output_tokens: 600,
    });
    const answer = result.output_text?.trim();
    if (!answer) throw new Error("The AI returned an empty answer. Please try again.");
    return new Response(superjson.stringify({ answer }), { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    if (error instanceof FlootAiOutOfCreditsError) {
      return new Response(superjson.stringify({ message: "AI features are temporarily unavailable. Please try again later.", code: "OUT_OF_CREDITS" }), { status: 503, headers: { "Content-Type": "application/json" } });
    }
    if (error instanceof FlootAiRateLimitError) {
      return new Response(superjson.stringify({ message: "MoodShift is receiving many AI requests. Please wait a minute and try again.", code: "RATE_LIMITED" }), { status: 429, headers: { "Content-Type": "application/json" } });
    }
    const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
    return new Response(superjson.stringify({ message }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
}
