import { flootAi, FlootAiOutOfCreditsError, FlootAiRateLimitError } from "@floot/ai";
import superjson from "superjson";
import { schema } from "./discover_generate_POST.schema";

export async function handle(request: Request) {
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const kindLabel = input.kind === "QUOTE" ? "original short inspirational or reflective quotes (never attribute them to real people)" : input.kind === "JOKE" ? "clean, inclusive, genuinely funny jokes suitable for teens and adults" : "accurate, surprising, verifiable educational facts; avoid myths and unsupported claims";
    const requestedLanguage = input.kind === "JOKE" ? (input.topic.match(/\bin\s+(English|Hindi|Hinglish|Marathi|Gujarati|Bengali|Tamil|Telugu|Kannada|Malayalam|Punjabi|Urdu)\s*$/i)?.[1] || "English") : "English";
    const languageRule = input.kind === "JOKE" ? `Write every joke naturally in ${requestedLanguage}. Use the normal script for that language (Devanagari for Hindi/Marathi; Latin script for Hinglish). Do not translate word-for-word, mix in English unless Hinglish is requested, or return English jokes when another language is selected.` : "Write in clear, natural English.";
    const result = await flootAi.chat({ model: "gpt-6-luna", instructions: `Create exactly 8 fresh MoodShift Discover cards. Category: ${kindLabel}. Topic: ${input.topic}. ${languageRule} Avoid these recent titles: ${input.exclude.map(x => JSON.stringify(x)).join(", ")}. Return ONLY a compact JSON array of 8 objects with keys title and by. Keep each title under 100 characters and by under 35 characters. For FACT, never invent sources, studies, numbers or dates. For JOKE, be clean, inclusive and genuinely funny. For QUOTE, never attribute to a real person.`, input: `Write 8 concise new ${input.kind.toLowerCase()} cards about ${input.topic}.`, max_output_tokens: 650 });
    const raw = result.output_text?.trim() ?? "";
    const json = raw.slice(raw.indexOf("["), raw.lastIndexOf("]") + 1);
    const parsed = JSON.parse(json) as Array<{ title?: string; by?: string }>;
    const tones = ["lavender", "peach", "mint", "blue"] as const;
    const items = parsed.slice(0, 8).filter(x => typeof x.title === "string" && x.title.trim()).map((x, i) => ({ kind: input.kind, topic: input.topic, title: x.title!.trim().slice(0, 420), by: typeof x.by === "string" ? x.by.slice(0, 100) : input.topic, tone: tones[i % tones.length] }));
    if (items.length < 4) throw new Error("The content generator returned too few cards. Please try again.");
    return new Response(superjson.stringify({ items }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof FlootAiOutOfCreditsError) return new Response(superjson.stringify({ error: "More Discover content is temporarily unavailable. Please try again later.", code: "OUT_OF_CREDITS" }), { status: 503, headers: { "Content-Type": "application/json" } });
    if (error instanceof FlootAiRateLimitError) return new Response(superjson.stringify({ error: "Please wait a moment before loading another batch.", code: "RATE_LIMITED" }), { status: 429, headers: { "Content-Type": "application/json" } });
    const message = error instanceof Error ? error.message : "Could not generate Discover content.";
    return new Response(superjson.stringify({ error: message }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
}
