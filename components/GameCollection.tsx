import React, { useState } from "react";
import { Button } from "./Button";

const couplePrompts = [
  "What is one small moment with me that you replay in your mind?",
  "Which ordinary day together would you happily relive?",
  "What is something new you would love for us to try?",
  "What makes you feel most appreciated?",
  "Plan our dream low-budget date in three details.",
  "What is one thing you think I am better at than I realise?",
  "Choose: a cosy night in or an unplanned little adventure? Why?",
  "Finish this sentence: I feel closest to you when…",
  "What is a goal you would love us to cheer each other toward?",
  "What is one question you have wanted to ask me, with no pressure to answer?",
  "Which love language makes you feel most cared for?",
  "What is a funny memory that still makes you smile?"
];
const friendDecks: Record<string,string[]> = {
  "Truth or Dare": ["Truth: What is a tiny thing that always improves your mood?","Truth: What is a harmless habit you have never told anyone?","Dare: Describe your current mood as a movie title.","Dare: Give someone in the room a sincere, specific compliment.","Truth: What is one thing you wish people understood about you?"],
  "Never Have I Ever": ["Never have I ever waved back at someone who wasn't waving at me.","Never have I ever stayed up all night for a show or game.","Never have I ever forgotten why I walked into a room.","Never have I ever laughed at the wrong moment.","Never have I ever made a playlist for a very specific mood."],
  "Two Truths & a Lie": ["Share two true, light-hearted facts and one made-up fact. Let everyone guess.","Tell three stories about school or college — one is fictional.","Share three food opinions — one is a lie."],
  "Emoji Guess": ["Describe a movie using only emojis.","Send three emojis that describe your weekend and let others guess.","Turn a famous song title into emojis."],
  "Would You Rather": ["Explore a new country every year or master one favourite city?","Always have the perfect playlist or always find the perfect snack?","A quiet cabin in the hills or a cosy beach house?","Relive your favourite memory or preview one happy future moment?"],
  "Word Battle": ["Take turns naming animals beginning with the last letter of the previous animal.","Name five things found in a college bag in 15 seconds.","Build a story one word at a time. No pauses longer than three seconds."],
  "Quick Challenges": ["Draw your favourite food in 30 seconds and let your friend guess.","Describe your day using only three emojis.","Name five things in a category before the timer runs out.","Invent a silly new holiday and explain its rules."]
};
const coupleDecks: Record<string,string[]> = {
  "How Well Do You Know Me?": ["What is my ideal way to spend a free Sunday?","Which little thing instantly cheers me up?","What is one dream destination I talk about?"],
  "This or That": ["Sunrise date or stargazing date?","Cook together or discover a new café?","Handwritten note or thoughtful playlist?"],
  "Our Memory Lane": ["Describe a moment together that made you laugh unexpectedly.","What detail do you remember from one of our first conversations?","Which shared day would you happily relive?"],
  "Love Language Challenge": ["Name one small act that makes you feel appreciated.","What kind of encouragement means the most to you?","How do you like to be supported on a difficult day?"],
  "Complete My Sentence": ["I feel most understood when…","A little thing I never want us to stop doing is…","My favourite kind of quality time is…"],
  "Dream Date Planner": ["Plan a perfect date with a tiny budget and three creative details.","Choose a season, a place and one activity for your dream date.","Design a cosy date night at home, from snacks to soundtrack."],
  "Compatibility Challenge": ["Pick a weekend activity each, then find one plan you both enjoy.","Choose a comfort meal you would both happily share.","Name one new skill or hobby you could learn together."],
  "Question Jar for Two": couplePrompts
};
const faces = ["🌙","🌸","🍀","☁️","🌈","🪷","🫧","⭐"];

export function GameCollection() {
  const [tab, setTab] = useState("Play Alone");
  const [prompt, setPrompt] = useState(couplePrompts[0]);
  const [friendPrompt, setFriendPrompt] = useState(friendDecks["Would You Rather"][0]);
  const [friendGame, setFriendGame] = useState("Would You Rather");
  const [cards, setCards] = useState(() => [...faces, ...faces].map((face, index) => ({ id: index, face, order: Math.random() })).sort((a,b)=>a.order-b.order));
  const [opened, setOpened] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);
  const [answer, setAnswer] = useState("");
  const [coupleGame, setCoupleGame] = useState("Question Jar for Two");
  const chooseCard = (id: number) => {
    if (opened.includes(id) || matched.includes(id) || opened.length === 2) return;
    const next = [...opened, id]; setOpened(next);
    if (next.length === 2) {
      setMoves(value => value + 1);
      const first = cards.find(card => card.id === next[0]);
      const second = cards.find(card => card.id === next[1]);
      if (first?.face === second?.face) { setMatched(old => [...old, ...next]); setOpened([]); }
      else window.setTimeout(() => setOpened([]), 750);
    }
  };
  const resetMemory = () => { setCards(old => [...old].sort(()=>Math.random()-.5)); setOpened([]); setMatched([]); setMoves(0); };
  const randomCouplePrompt = () => { const deck = coupleDecks[coupleGame] || couplePrompts; const choices = deck.filter(value => value !== prompt); setPrompt(choices[Math.floor(Math.random()*choices.length)] || deck[0]); setAnswer(""); };
  const randomFriendPrompt = () => { const deck = friendDecks[friendGame] || friendDecks["Would You Rather"]; const choices = deck.filter(value => value !== friendPrompt); setFriendPrompt(choices[Math.floor(Math.random()*choices.length)] || deck[0]); };

  return <section style={{ margin: "20px 0", padding: 20, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
    <span style={{ color: "var(--primary)", fontSize: 10, fontWeight: 700, letterSpacing: 1.4 }}>MOODSHIFT GAME LOUNGE</span>
    <h2 style={{ margin: "6px 0" }}>A little play, a little pause.</h2>
    <p style={{ color: "var(--muted-foreground)", fontSize: 12 }}>Choose a gentle solo game or a conversation game. Skip any prompt you don't like.</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "14px 0" }}>{["Play Alone","Play with Friends","Just Us","Relax & Unwind"].map(value=><Button key={value} size="sm" variant={tab===value?"primary":"outline"} onClick={()=>setTab(value)}>{value}</Button>)}</div>
    {tab === "Play Alone" && <div style={{ padding: 15, borderRadius: 14, background: "var(--background)" }}><b>Memory Match</b><p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Find all eight matching pairs. Moves: {moves} · Pairs: {matched.length/2}/8</p><div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 8, maxWidth: 440 }}>{cards.map(card=><button key={card.id} onClick={()=>chooseCard(card.id)} aria-label={opened.includes(card.id)||matched.includes(card.id)?card.face:"Reveal card"} style={{ aspectRatio:"1", borderRadius:12, border:"1px solid var(--border)", background:matched.includes(card.id)?"var(--accent)":"var(--card)", fontSize:25 }}>{opened.includes(card.id)||matched.includes(card.id)?card.face:"✦"}</button>)}</div><div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}><Button size="sm" variant="outline" onClick={resetMemory}>Shuffle & restart</Button>{matched.length===16&&<b>Lovely focus! You found every pair. ✨</b>}</div></div>}
    {tab === "Play with Friends" && <div style={{ padding: 15, borderRadius: 14, background: "var(--background)" }}><b>Choose a party game</b><div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>{Object.keys(friendDecks).map(game=><Button key={game} size="sm" variant={friendGame===game?"primary":"outline"} onClick={()=>{setFriendGame(game);setFriendPrompt(friendDecks[game][0])}}>{game}</Button>)}</div><p style={{ fontSize: 13, lineHeight: 1.6, minHeight: 65 }}>{friendPrompt}</p><Button size="sm" onClick={randomFriendPrompt}>Next prompt</Button><p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>These are pass-and-play prompts on one device. For remote play, use the private online room for Quiz Battle and Would You Rather. Ludo, racing and live drawing are not online yet. Every prompt can be skipped.</p></div>}
    {tab === "Just Us" && <div style={{ padding: 15, borderRadius: 14, background: "var(--background)" }}><span style={{ color: "var(--primary)", fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>JUST US · COUPLE GAMES</span><p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Private, low-pressure games for two. Skip anything, keep answers between you, and take turns.</p><div style={{ display:"flex", flexWrap:"wrap", gap:6, margin:"10px 0" }}>{Object.keys(coupleDecks).map(game=><Button key={game} size="sm" variant={coupleGame===game?"primary":"outline"} onClick={()=>{setCoupleGame(game);setPrompt(coupleDecks[game][0]);setAnswer("")}}>{game}</Button>)}</div><h3 style={{ fontSize: 18, lineHeight: 1.5 }}>{prompt}</h3><textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer privately, or talk it through together…" rows={3} style={{ width:"100%", boxSizing:"border-box", borderRadius:10, border:"1px solid var(--border)", background:"var(--card)", color:"var(--foreground)", padding:10, font:"inherit" }}/><div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:10 }}><Button size="sm" onClick={randomCouplePrompt}>Next prompt</Button><Button size="sm" variant="outline" onClick={()=>setAnswer("")}>Clear answer</Button></div><p style={{ fontSize:11, color:"var(--muted-foreground)" }}>Answers stay on this device only. For a shared experience, read prompts aloud and take turns. These are not synced across devices yet.</p></div>}
    {tab === "Relax & Unwind" && <div style={{ padding: 15, borderRadius: 14, background: "var(--background)" }}><b>Bubble Pop</b><p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Tap the bubbles at your own pace. No score, no rush.</p><div style={{ display:"grid", gridTemplateColumns:"repeat(6,minmax(0,1fr))", gap:8 }}>{Array.from({length:24},(_,i)=><button key={i} onClick={()=>setPoppedBubbles(old=>old.includes(i)?old:[...old,i])} aria-label={`Pop bubble ${i+1}`} style={{ aspectRatio:"1", borderRadius:"50%", border:"1px solid var(--border)", background:poppedBubbles.includes(i)?"var(--muted)":"radial-gradient(circle at 30% 25%,white, #c9b8e8)", color:"#6d5a8c", fontSize:18 }}>{poppedBubbles.includes(i)?"✧":" "}</button>)}</div><p style={{ fontSize:11, color:"var(--muted-foreground)" }}>{poppedBubbles.length} bubbles popped</p><Button size="sm" variant="outline" onClick={()=>setPoppedBubbles([])}>Reset bubbles</Button></div>}
  </section>;
}