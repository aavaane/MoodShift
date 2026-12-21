import React, { useRef, useState } from "react";
import { Button } from "./Button";
import styles from "./MoodReliefCorner.module.css";

const colors = ["#d8c8f2", "#f3b8c8", "#a9d9ca", "#f2d18d", "#b8d6ed"];

export function MoodReliefCorner() {
  const [activity, setActivity] = useState("chalk");
  const [color, setColor] = useState(colors[0]);
  const [crushes, setCrushes] = useState(0);
  const [popped, setPopped] = useState<number[]>([]);
  const [breath, setBreath] = useState("Ready when you are");
  const [stretch, setStretch] = useState(50);
  const [sandCuts, setSandCuts] = useState(0);
  const [switches, setSwitches] = useState([false, true, false, false, true, false]);
  const [liquid, setLiquid] = useState(["#d6b8ef", "#9ed7ca"]);
  const [scribblePoints, setScribblePoints] = useState<{x:number;y:number;color:string;size:number}[]>([]);
  const [brush, setBrush] = useState("Pencil");
  const [pads, setPads] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(65);
  const [hapticsOn, setHapticsOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const crushStopRef = useRef<number | null>(null);

  const playCrush = () => {
    if (!soundOn || volume <= 0 || !audioRef.current) return;
    const audio = audioRef.current;
    audio.pause();
    audio.volume = volume / 100;
    audio.currentTime = 0;
    if (crushStopRef.current) window.clearTimeout(crushStopRef.current);
    void audio.play().then(() => {
      // Chalk audio is deliberately capped at five seconds per interaction.
      crushStopRef.current = window.setTimeout(() => { audio.pause(); audio.currentTime = 0; }, 5000);
    }).catch(() => { /* Sound is optional; the interaction remains usable if audio is blocked. */ });
  };

  const crush = () => { setCrushes(value => Math.min(value + 1, 12)); void playCrush(); if (hapticsOn && "vibrate" in navigator) navigator.vibrate([12, 18, 22]); };
  const resetChalk = () => setCrushes(0);
  const pop = (index: number) => setPopped(old => old.includes(index) ? old : [...old, index]);
  const resetBubbles = () => setPopped([]);
  const draw = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointermove" && event.buttons !== 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setScribblePoints(old => [...old.slice(-500), { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100, color, size: brush === "Marker" ? 15 : brush === "Crayon" ? 11 : brush === "Watercolour" ? 19 : 5 }]);
    if (event.type === "pointerdown") {
      try { const Ctx = window.AudioContext; const ctx = new Ctx(); const oscillator = ctx.createOscillator(); const gain = ctx.createGain(); oscillator.type = "sine"; oscillator.frequency.value = brush === "Pencil" ? 420 : brush === "Marker" ? 520 : brush === "Crayon" ? 300 : 640; gain.gain.setValueAtTime(0.025, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09); oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + 0.09); oscillator.onended = () => void ctx.close(); } catch { /* Audio is optional; drawing still works. */ }
    }
  };

  return <section className={styles.wrap}>
    <audio ref={audioRef} src="/_cdn/static/4e3cb56b-a59e-4495-8840-5f84e87bc624-moodshift-chalk-crush.mp3" preload="auto" />
    <div className={styles.intro}><span className={styles.eyebrow}>NO EXPLANATION NEEDED</span><h2>Mood Relief Corner</h2><p>Need a tiny reset? Pick something satisfying. No scores, no timers, no pressure.</p>
      <div className={styles.accessBar}><button type="button" aria-pressed={soundOn} onClick={() => setSoundOn(v => !v)}>{soundOn ? "🔊 Sound on" : "🔇 Sound off"}</button><label>Volume <input aria-label="Sound volume" type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/></label><button type="button" aria-pressed={hapticsOn} onClick={() => setHapticsOn(v => !v)}> {hapticsOn ? "Vibration on" : "Vibration off"}</button></div>
    </div>
    <div className={styles.tabs}>
      <Button size="sm" variant={activity === "chalk" ? "primary" : "outline"} onClick={() => setActivity("chalk")}>🧱 Chalk Crush</Button>
      <Button size="sm" variant={activity === "bubbles" ? "primary" : "outline"} onClick={() => setActivity("bubbles")}>🫧 Bubble Pop</Button>
      <Button size="sm" variant={activity === "scribble" ? "primary" : "outline"} onClick={() => setActivity("scribble")}>🖍️ Sound Scribble</Button>
      <Button size="sm" variant={activity === "pads" ? "primary" : "outline"} onClick={() => setActivity("pads")}>🟣 Pop-Up Fidget</Button>
      <Button size="sm" variant={activity === "slime" ? "primary" : "outline"} onClick={() => setActivity("slime")}>🟢 Slime Stretch</Button>
      <Button size="sm" variant={activity === "sand" ? "primary" : "outline"} onClick={() => setActivity("sand")}>🏖️ Sand Slice</Button>
      <Button size="sm" variant={activity === "liquid" ? "primary" : "outline"} onClick={() => setActivity("liquid")}>🎨 Liquid Art</Button>
      <Button size="sm" variant={activity === "fidget" ? "primary" : "outline"} onClick={() => setActivity("fidget")}>🎛️ Fidget Board</Button>
      <Button size="sm" variant={activity === "breath" ? "primary" : "outline"} onClick={() => setActivity("breath")}>🌿 Reset Breath</Button>
    </div>
    {activity === "chalk" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>SIGNATURE ACTIVITY</span><h3>Chalk Crush</h3><p>Press the chalk. Watch it crumble into soft colourful powder.</p></div><span className={styles.counter}>{crushes === 0 ? "Fresh chalk" : `${crushes} presses`}</span></div>
      <div className={styles.chalkStage} style={{ "--chalk": color } as React.CSSProperties}>
        <button type="button" className={`${styles.chalkPiece} ${crushes > 0 ? styles.crushed : ""}`} onClick={crush} aria-label="Press virtual chalk to crush it"><span/><span/><span/></button>
        {Array.from({ length: Math.min(crushes * 5, 40) }, (_, i) => <i key={`${crushes}-${i}`} className={styles.crumb} style={{ left: `${8 + (i * 37) % 84}%`, top: `${25 + (i * 19) % 65}%`, transform: `rotate(${(i * 43) % 180}deg)`, background: color, width: `${4 + (i % 5) * 2}px` }} />)}
        <span className={styles.stageHint}>{crushes ? "A little more, or start fresh" : "Your virtual chalk is ready"}</span>
      </div>
      <div className={styles.palette}>{colors.map(c => <button key={c} aria-label="Choose chalk colour" onClick={() => setColor(c)} className={color === c ? styles.colorActive : ""} style={{ background: c }} />)}</div>
      <div className={styles.actions}><Button onClick={crush}>Press & crush ✨</Button><Button variant="outline" onClick={resetChalk}>Fresh chalk</Button></div>
      <small className={styles.note}>A playful virtual simulation — nothing real is being broken.</small>
    </article>}
    {activity === "bubbles" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>SATISFYING LITTLE CLICKS</span><h3>Bubble Pop</h3><p>Pop as many as you like. Refill the board whenever you want.</p></div><span className={styles.counter}>{popped.length}/24 popped</span></div>
      <div className={styles.bubbleGrid}>{Array.from({ length: 24 }, (_, i) => <button key={i} onClick={() => pop(i)} className={popped.includes(i) ? styles.bubblePopped : styles.bubble} aria-label={`Bubble ${i + 1}`}>{popped.includes(i) ? "·" : ""}</button>)}</div>
      <div className={styles.actions}><Button variant="outline" onClick={resetBubbles}>Reset bubbles</Button></div>
    </article>}
    {activity === "scribble" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>DRAW A LITTLE SOUND</span><h3>Sound Scribble</h3><p>Drag a finger or mouse across the page. Each brush has its own soft tone.</p></div></div>
      <div className={styles.brushes}>{["Pencil", "Marker", "Crayon", "Watercolour"].map(b => <Button key={b} size="sm" variant={brush === b ? "primary" : "outline"} onClick={() => setBrush(b)}>{b}</Button>)}</div>
      <div role="application" aria-label="Drawing canvas. Use touch or mouse to draw; clear page to erase." className={styles.scribbleBoard} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); draw(e); }} onPointerMove={draw}>{scribblePoints.map((point, i) => <i key={i} style={{ left: `${point.x}%`, top: `${point.y}%`, width: point.size, height: point.size, background: point.color, opacity: brush === "Watercolour" ? .35 : .8 }}/>)}</div>
      <div className={styles.palette}>{colors.map(c => <button key={c} aria-label="Choose drawing colour" onClick={() => setColor(c)} className={color === c ? styles.colorActive : ""} style={{ background: c }} />)}</div>
      <div className={styles.actions}><Button variant="outline" onClick={() => setScribblePoints([])}>Clear page</Button></div>
    </article>}
    {activity === "pads" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>PRESS THEM ALL</span><h3>Pop-Up Fidget</h3><p>Press a pad to push it in. Tap again to pop it back up.</p></div><span className={styles.counter}>{pads.length}/16 pressed</span></div>
      <div className={styles.padGrid}>{Array.from({length:16},(_,i)=><button key={i} onClick={()=>setPads(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} className={pads.includes(i)?styles.padPressed:styles.padRaised} aria-label={`Fidget pad ${i+1}`}/>)}</div>
      <div className={styles.actions}><Button variant="outline" onClick={()=>setPads([])}>Reset pads</Button></div>
    </article>}
    {activity === "slime" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>STRETCH · SQUISH · RELEASE</span><h3>Slime Stretch</h3><p>Move the slider to stretch your virtual slime, then let it settle.</p></div><span className={styles.counter}>{stretch}% stretch</span></div>
      <div className={styles.slimeStage} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setStretch(Math.max(0,Math.min(100,Math.round((e.clientX-e.currentTarget.getBoundingClientRect().left)/e.currentTarget.clientWidth*100)))); }} onPointerMove={e => { if(e.buttons!==1)return; const r=e.currentTarget.getBoundingClientRect(); setStretch(Math.max(0,Math.min(100,Math.round((e.clientX-r.left)/r.width*100)))); }}><div className={styles.slimeBlob} style={{ transform: `scaleX(${0.65 + stretch / 65}) scaleY(${1.15 - stretch / 300}) rotate(${(stretch-50)/7}deg)` }}/></div>
      <input aria-label="Stretch slime" className={styles.stretchRange} type="range" min="0" max="100" value={stretch} onChange={e => setStretch(Number(e.target.value))}/>
      <div className={styles.actions}><Button variant="outline" onClick={() => setStretch(0)}>Let it settle</Button><Button onClick={() => setStretch(100)}>Stretch it out</Button></div>
    </article>}
    {activity === "sand" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>A LITTLE TEXTURE PLAY</span><h3>Sand Slice</h3><p>Tap the sand mound to make a soft virtual slice. Reshape it with a fresh mound.</p></div><span className={styles.counter}>{sandCuts} slices</span></div>
      <button className={styles.sandStage} onClick={() => setSandCuts(value => value + 1)} aria-label="Slice the virtual sand"><span className={styles.sandMound} style={{ clipPath: sandCuts % 2 ? "polygon(0 100%, 10% 35%, 30% 50%, 48% 12%, 67% 45%, 88% 30%, 100% 100%)" : "polygon(0 100%, 8% 55%, 25% 30%, 43% 48%, 58% 18%, 76% 42%, 94% 52%, 100% 100%)" }}/><span className={styles.sandHint}>Tap to slice</span></button>
      <div className={styles.actions}><Button variant="outline" onClick={() => setSandCuts(0)}>Reshape sand</Button></div>
    </article>}
    {activity === "liquid" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>COLOUR WITHOUT RULES</span><h3>Liquid Art</h3><p>Choose two colours and watch them swirl together.</p></div></div>
      <div className={styles.liquidStage} style={{ background: `radial-gradient(ellipse at 30% 40%, ${liquid[0]}, transparent 58%), radial-gradient(ellipse at 70% 65%, ${liquid[1]}, transparent 60%), #f7f2f8` }}/>
      <div className={styles.palette}>{liquid.map((c, i) => <label key={i} className={styles.colorPicker}><span>Colour {i + 1}</span><input type="color" value={c} onChange={e => setLiquid(old => old.map((v, n) => n === i ? e.target.value : v))}/></label>)}</div>
      <div className={styles.actions}><Button variant="outline" onClick={() => setLiquid(["#d6b8ef", "#9ed7ca"])}>Reset colours</Button></div>
    </article>}
    {activity === "fidget" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>PRESS · TOGGLE · REPEAT</span><h3>Fidget Board</h3><p>Flip the switches just because you can.</p></div><span className={styles.counter}>{switches.filter(Boolean).length} on</span></div>
      <div className={styles.fidgetGrid}>{switches.map((on, i) => <button key={i} onClick={() => setSwitches(old => old.map((v, n) => n === i ? !v : v))} className={on ? styles.switchOn : styles.switchOff} aria-label={`Toggle switch ${i + 1}`}><i/></button>)}</div>
      <div className={styles.actions}><Button variant="outline" onClick={() => setSwitches([false, false, false, false, false, false])}>All off</Button><Button onClick={() => setSwitches([true, true, true, true, true, true])}>All on</Button></div>
    </article>}
    {activity === "breath" && <article className={styles.activity}>
      <div className={styles.activityHead}><div><span className={styles.eyebrow}>A GENTLE PAUSE</span><h3>One softer breath</h3><p>No need to do it perfectly. Follow a comfortable pace, or simply sit quietly.</p></div></div>
      <div className={styles.breathStage}><div className={styles.breathOrb}/><strong>{breath}</strong><span>Try breathing in gently, then letting it go slowly.</span></div>
      <div className={styles.actions}><Button onClick={() => setBreath("Breathe in gently")}>Breathe in</Button><Button variant="outline" onClick={() => setBreath("Breathe out slowly")}>Breathe out</Button><Button variant="ghost" onClick={() => setBreath("Ready when you are")}>Reset</Button></div>
    </article>}
    <div className={styles.footerNote}>You can leave whenever you want. These activities are for a small moment of distraction or calm, not medical treatment.</div>
  </section>;
}