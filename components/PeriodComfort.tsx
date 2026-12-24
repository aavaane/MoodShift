import React, { useEffect, useState } from "react";
import { Button } from "./Button";

export function PeriodComfort({ nextPeriodDate }: { nextPeriodDate?: string }) {
  const [minutes, setMinutes] = useState(20);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [running, setRunning] = useState(false);
  const [showerReminder, setShowerReminder] = useState(true);
  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running, secondsLeft]);
  useEffect(() => { if (secondsLeft === 0) setRunning(false); }, [secondsLeft]);
  const choose = (value: number) => { const safe = Math.max(1, Math.min(180, Math.round(value || 1))); setMinutes(safe); setSecondsLeft(safe * 60); setRunning(false); };
  const format = `${Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:${(secondsLeft % 60).toString().padStart(2, "0")}`;
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 16, marginTop: 16 }}>
    <section style={{ padding: 22, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
      <span style={{ fontSize: 10, letterSpacing: 1.4, color: "var(--primary)", fontWeight: 700 }}>REST TOOL</span>
      <h2 style={{ margin: "8px 0" }}>Custom nap timer 🌙</h2>
      <p style={{ color: "var(--muted-foreground)", fontSize: 13 }}>Set any duration from 1 to 180 minutes.</p>
      <label style={{ display: "grid", gap: 7, fontSize: 12, margin: "14px 0" }}>Nap duration (minutes)<input aria-label="Nap duration in minutes" type="number" min="1" max="180" value={minutes} disabled={running} onChange={e => choose(Number(e.target.value))} style={{ width: "100%", padding: 11, borderRadius: 10, border: "1px solid var(--border)", background: "var(--background)", color: "var(--foreground)" }}/></label>
      <div style={{ fontSize: 38, fontVariantNumeric: "tabular-nums", fontWeight: 650, margin: "12px 0" }}>{format}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Button onClick={() => setRunning(value => !value)} disabled={secondsLeft === 0}>{running ? "Pause" : "Start nap"}</Button><Button variant="outline" onClick={() => choose(minutes)}>Reset</Button></div>
      {secondsLeft === 0 && <p role="status" style={{ color: "var(--primary)" }}>Nap timer complete. Wake gently, if you're ready. 💗</p>}
    </section>
    <section style={{ padding: 22, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
      <span style={{ fontSize: 10, letterSpacing: 1.4, color: "var(--primary)", fontWeight: 700 }}>GENTLE REMINDER</span>
      <h2 style={{ margin: "8px 0" }}>Next-period shower 🚿</h2>
      <p style={{ color: "var(--muted-foreground)", fontSize: 13 }}>A small self-care nudge to plan a warm, comfortable shower around your next period.</p>
      <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, fontSize: 13 }}><input type="checkbox" checked={showerReminder} onChange={e => setShowerReminder(e.target.checked)}/> Keep this reminder visible in HerSpace</label>
      {showerReminder ? <p style={{ marginTop: 14, padding: 13, borderRadius: 12, background: "var(--background)", fontSize: 13 }}>{nextPeriodDate ? `Your next period is estimated around ${new Date(`${nextPeriodDate}T12:00:00`).toLocaleDateString(undefined,{dateStyle:"long"})}. Consider planning a comfortable shower around then.` : "When your period is approaching, prepare a fresh towel and comfortable clothes."} A warm shower may feel soothing; choose a temperature that feels good to you.</p> : <p style={{ color: "var(--muted-foreground)", fontSize: 12, marginTop: 14 }}>Reminder hidden. You can turn it back on any time.</p>}
      <small style={{ color: "var(--muted-foreground)" }}>This is an in-app reminder, not a phone notification.</small>
    </section>
  </div>;
}
