import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "./Button";

const games = [
  { id: "slime", name: "Slime Studio", detail: "Stretch, squish and let go", icon: "🫧" },
  { id: "bubble", name: "Bubble Pop", detail: "Pop at your own pace", icon: "🫧" },
  { id: "breath", name: "Breathing Garden", detail: "Follow a gentle breathing rhythm", icon: "🌿" },
  { id: "color", name: "Color Therapy", detail: "Paint a calm little pattern", icon: "🎨" },
  { id: "memory", name: "Zen Match", detail: "A quiet matching game", icon: "🌙" },
  { id: "sand", name: "Interactive Sand Play", detail: "Make soft patterns in the sand", icon: "🏖️" },
];

export function MindRelaxingGames() {
  const [stage, setStage] = useState<"categories" | "games" | "playing">("categories");
  const [game, setGame] = useState("slime");
  const [muted, setMuted] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [color, setColor] = useState("#b9a6df");
  const [breath, setBreath] = useState("Breathe in");
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (game !== "breath" || stage !== "playing") return;
    const timer = window.setInterval(() => setBreath(v => v === "Breathe in" ? "Breathe out" : "Breathe in"), 4000);
    return () => window.clearInterval(timer);
  }, [game, stage]);
  useEffect(() => () => { void audio.current?.close(); audio.current = null; }, []);
  const sound = (kind: "pop" | "squish") => {
    if (muted) return;
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      if (!audio.current || audio.current.state === "closed") audio.current = new Ctx();
      const ctx = audio.current;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = kind === "pop" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(kind === "pop" ? 620 + Math.random() * 260 : 170, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(kind === "pop" ? 180 : 90, ctx.currentTime + (kind === "pop" ? .12 : .22));
      gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.13, ctx.currentTime + .012); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .24);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .25);
    } catch { /* Audio is an optional enhancement. */ }
  };
  const start = (id: string) => { setGame(id); setPopped([]); setStage("playing"); };
  const back = () => setStage(stage === "playing" ? "games" : "categories");
  return <section style={{ margin: "18px 0", padding: 20, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}><div><span style={{ color: "var(--primary)", fontSize: 10, fontWeight: 700, letterSpacing: 1.3 }}>MIND RELAXING GAMES</span><h2 style={{ margin: "5px 0" }}>Slow down. Play softly.</h2></div><Button size="sm" variant="outline" onClick={() => setMuted(v => !v)}>{muted ? <VolumeX size={14}/> : <Volume2 size={14}/>} {muted ? "Sound off" : "Sound on"}</Button></div>
    {stage !== "categories" && <Button size="sm" variant="ghost" onClick={back}><ArrowLeft size={14}/> Back</Button>}
    {stage === "categories" && <><p style={{ color: "var(--muted-foreground)", fontSize: 13 }}>Choose a calm activity to explore.</p><Button onClick={() => setStage("games")}>Explore relaxing games <ArrowLeft size={14}/></Button></>}
    {stage === "games" && <><h3>Choose your little reset</h3><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 10 }}>{games.map(g => <button key={g.id} onClick={() => start(g.id)} style={{ textAlign: "left", padding: 15, border: "1px solid var(--border)", borderRadius: 13, background: "var(--background)", color: "var(--foreground)", cursor: "pointer" }}><span style={{ fontSize: 25 }}>{g.icon}</span><b style={{ display: "block", margin: "8px 0 4px" }}>{g.name}</b><small style={{ color: "var(--muted-foreground)" }}>{g.detail}</small></button>)}</div></>}
    {stage === "playing" && <div style={{ marginTop: 12, padding: 16, borderRadius: 14, background: "var(--background)", textAlign: "center" }}><h3>{games.find(g => g.id === game)?.name}</h3>
      {game === "slime" && <><p style={{ color: "var(--muted-foreground)", fontSize: 12 }}>Tap the slime to squish it. Stretch with the slider.</p><button onPointerDown={() => sound("squish")} onClick={() => sound("squish")} style={{ width: 170, height: 115, border: 0, borderRadius: "48% 52% 42% 58%", background: "radial-gradient(circle at 35% 25%,#fff9,transparent 34%),linear-gradient(145deg,#a8e1c7,#65b99a)", boxShadow: "inset -8px -10px 18px #317d5b33,0 12px 20px #317d5b22", cursor: "grab", touchAction: "none" }}> </button><input aria-label="Slime stretch" type="range" min="70" max="150" defaultValue="100" onChange={e => { const el = e.currentTarget.previousElementSibling as HTMLElement; if (el) el.style.transform = `scaleX(${Number(e.target.value) / 100})`; sound("squish"); }} style={{ display: "block", width: "100%", marginTop: 18 }}/></>}
      {game === "bubble" && <><p style={{ color: "var(--muted-foreground)", fontSize: 12 }}>Each bubble makes a tiny pop. No score, no rush.</p><div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 9 }}>{Array.from({ length: 20 }, (_, i) => <button key={i} onClick={() => { if (!popped.includes(i)) sound("pop"); setPopped(old => old.includes(i) ? old : [...old, i]); }} style={{ aspectRatio: "1", borderRadius: "50%", border: "1px solid #b9a5d4", background: popped.includes(i) ? "var(--muted)" : "radial-gradient(circle at 30% 25%,white,#c9b8e8)", color: "#6d5a8c", fontSize: 19 }}>{popped.includes(i) ? "✧" : ""}</button>)}</div><p>{popped.length}/20 popped</p><Button size="sm" variant="outline" onClick={() => setPopped([])}><RotateCcw size={13}/> Reset</Button></>}
      {game === "breath" && <div style={{ padding: 25 }}><div style={{ width: 120, height: 120, margin: "15px auto", borderRadius: "50%", background: "linear-gradient(135deg,#d7c8ed,#b6d9ce)", animation: "moodBreath 8s ease-in-out infinite alternate" }}/><h3>{breath}</h3><p style={{ color: "var(--muted-foreground)" }}>Follow the circle gently. You can stop whenever you like.</p><style>{"@keyframes moodBreath{from{transform:scale(.72);opacity:.75}to{transform:scale(1.12);opacity:1}}"}</style></div>}
      {game === "color" && <><p>Choose a colour, then tap the canvas to paint.</p><input aria-label="Choose paint colour" type="color" value={color} onChange={e => setColor(e.target.value)}/><div onClick={e => { const rect = e.currentTarget.getBoundingClientRect(); const dot = document.createElement("i"); dot.style.cssText = `position:absolute;left:${Math.random()*85+5}%;top:${Math.random()*75+10}%;width:34px;height:34px;border-radius:50%;background:${color};opacity:.8`; e.currentTarget.appendChild(dot); }} style={{ position: "relative", overflow: "hidden", height: 180, marginTop: 12, border: "1px dashed var(--border)", borderRadius: 12, background: "var(--card)" }}/></>}
      {game === "memory" && <><p>Try a quiet matching round: pick any pair of symbols.</p><div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>{["🌙","🌸","🍀","☁️","🌙","🌸","🍀","☁️"].map((v,i)=><button key={i} onClick={e => { e.currentTarget.textContent = v; }} style={{ aspectRatio: "1", borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 23 }}>✦</button>)}</div></>}
      {game === "sand" && <><p>Tap the sand to leave a soft little mark.</p><div onClick={e => { const el = document.createElement("span"); el.textContent = "✧"; el.style.cssText = `position:absolute;left:${Math.random()*85+5}%;top:${Math.random()*75+10}%;color:#9c7a49;font-size:24px`; e.currentTarget.appendChild(el); }} style={{ position: "relative", height: 190, borderRadius: 12, background: "linear-gradient(#f7f0e8,#e8d4b7)", overflow: "hidden" }}/></>}
    </div>}
  </section>;
}