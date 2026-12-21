import React, { useState } from "react";
import { HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { postMoodshiftAi } from "../endpoints/moodshift_ai_POST.schema";

export function ArgumentSolver() {
  const [sideA, setSideA] = useState("");
  const [sideB, setSideB] = useState("");
  const [agreeA, setAgreeA] = useState(false);
  const [agreeB, setAgreeB] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [followUp, setFollowUp] = useState("");
  const [dialogue, setDialogue] = useState<string[]>([]);
  const solve = async () => {
    if (!sideA.trim() || !sideB.trim() || !agreeA || !agreeB || loading) return;
    setLoading(true); setResult(""); setDialogue([]);
    try {
      const response = await postMoodshiftAi({ action: "chat", text: `You are MoodShift Argument Solver, a skilled, patient, neutral mediator. Both participants explicitly consented. Do not judge or decide a winner. Work in stages: (1) reflect each person's perspective separately and charitably; (2) distinguish observable facts, interpretations, assumptions and missing information; (3) identify the actual point of disagreement and each person's underlying needs; (4) ask both to correct your summary before proposing a solution. If the facts are already clear, offer 2-3 balanced, specific options with trade-offs and a small first step each person can accept. Ask one focused question at a time and keep facilitating based on their answers. Check that any proposed agreement is voluntary, specific, realistic and fair to both. Never pressure forgiveness, apology or reconciliation. If there are threats, fear, coercion, abuse or controlling behaviour, stop joint mediation and prioritise private safety support; do not suggest confronting the unsafe person. Use warm, simple language and respond in the language(s) the participants use.\nPERSON A'S PERSPECTIVE:\n${sideA.trim()}\n\nPERSON B'S PERSPECTIVE:\n${sideB.trim()}\n\nBegin with a balanced reflection and invite corrections; do not jump straight to a verdict.` });
      setResult(response.answer);
    } catch (error) { setResult((error as Error).message || "The solver is unavailable right now. Please try again."); }
    finally { setLoading(false); }
  };
  const continueMediation = async () => {
    if (!followUp.trim() || !result || loading) return;
    const entry = followUp.trim(); setFollowUp(""); setLoading(true);
    const nextDialogue = [...dialogue, `Participant update: ${entry}`];
    try {
      const response = await postMoodshiftAi({ action: "chat", text: `Continue this consent-based mediation as an ongoing dialogue. Maintain neutrality, address the latest update directly, correct any earlier misunderstanding, and move one step toward a fair, voluntary and concrete agreement. Ask at most one focused question if needed. Never pressure forgiveness or reconciliation. If fear, threats, coercion, abuse or controlling behaviour appear, stop joint mediation and prioritise private safety support.\nORIGINAL CONTEXT — A: ${sideA}\nB: ${sideB}\nPREVIOUS MEDIATOR RESPONSE: ${result}\nDIALOGUE SO FAR:\n${nextDialogue.join("\n")}` });
      setDialogue(nextDialogue); setResult(response.answer);
    } catch (error) { setFollowUp(entry); setDialogue(nextDialogue); setResult(`${result}\n\nI couldn't continue just now: ${(error as Error).message || "Please try again."}`); }
    finally { setLoading(false); }
  };
  return <section style={{ margin: "18px 0", padding: 20, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}><HeartHandshake size={23}/><div><span style={{ color: "var(--primary)", fontSize: 10, fontWeight: 700, letterSpacing: 1.2 }}>PRIVATE · CONSENT-BASED</span><h2 style={{ margin: "3px 0" }}>Argument Solver</h2></div></div>
    <p style={{ color: "var(--muted-foreground)", fontSize: 13, lineHeight: 1.6 }}>A calm space for two people to explain what happened and look for a fair way forward — even when you're far apart.</p>
    <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
      <label><b>Person A · What happened from your perspective?</b><Textarea rows={4} value={sideA} onChange={e => setSideA(e.target.value)} placeholder="Describe what happened, how it affected you, and what you need…"/></label>
      <label><b>Person B · What happened from your perspective?</b><Textarea rows={4} value={sideB} onChange={e => setSideB(e.target.value)} placeholder="Share your perspective in your own words…"/></label>
      <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><input type="checkbox" checked={agreeA} onChange={e => setAgreeA(e.target.checked)}/> Person A agrees to have this account reviewed by MoodShift AI.</label>
      <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12 }}><input type="checkbox" checked={agreeB} onChange={e => setAgreeB(e.target.checked)}/> Person B agrees to have this account reviewed by MoodShift AI.</label>
      <Button onClick={() => void solve()} disabled={!sideA.trim() || !sideB.trim() || !agreeA || !agreeB || loading}>{loading ? "Finding a fair way through…" : "Help us understand each other"} <Sparkles size={14}/></Button>
    </div>
    {result && <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "var(--background)", whiteSpace: "pre-wrap", lineHeight: 1.65, fontSize: 13 }}><b><Sparkles size={14}/> MoodShift AI · Neutral mediator</b><p>{result}</p>{dialogue.map((item, index) => <p key={index} style={{ color: "var(--muted-foreground)" }}>{item}</p>)}<div style={{ display: "flex", gap: 8, marginTop: 12 }}><Textarea rows={2} value={followUp} onChange={e => setFollowUp(e.target.value)} placeholder="Share a reply, correction, or what feels fair to you…"/><Button onClick={() => void continueMediation()} disabled={!followUp.trim() || loading}>{loading ? "Listening…" : "Continue"}</Button></div></div>}
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 14, color: "var(--muted-foreground)", fontSize: 11 }}><ShieldCheck size={16}/><span>Only continue if both people freely agree. This tool does not decide who is right. If there is fear, abuse, threats or coercion, prioritise safety instead of joint mediation. Avoid sharing identifying or highly sensitive details. The invite link opens the solver; it does not transmit either person's answers.</span></div>
  </section>;
}