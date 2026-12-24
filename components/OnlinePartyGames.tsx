import React, { useEffect, useMemo, useState } from "react";
import { Copy, Users, Wifi, WifiOff, Shuffle } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";
import { useRealtimeChannel, useRealtimeClient, useRealtimeConnectionStatus, useRealtimePresenceCount } from "./FlootRealtimeProvider";
import { channels } from "../helpers/realtimeChannels";

const quiz = [
  { q: "Which planet is known as the Red Planet?", a: ["Venus", "Mars", "Jupiter", "Mercury"], correct: 1 },
  { q: "How many sides does a hexagon have?", a: ["Five", "Six", "Seven", "Eight"], correct: 1 },
  { q: "Which ocean is the largest?", a: ["Atlantic", "Indian", "Pacific", "Arctic"], correct: 2 },
  { q: "What do bees collect from flowers?", a: ["Nectar", "Dew", "Seeds", "Bark"], correct: 0 },
  { q: "Which is the closest star to Earth?", a: ["Sirius", "The Sun", "Polaris", "Vega"], correct: 1 },
  { q: "Which gas do plants absorb?", a: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"], correct: 1 },
  { q: "How many minutes are in two hours?", a: ["90", "100", "120", "150"], correct: 2 },
  { q: "Which animal is the largest mammal?", a: ["Elephant", "Blue whale", "Giraffe", "Hippo"], correct: 1 },
  { q: "What is the capital of Japan?", a: ["Kyoto", "Osaka", "Tokyo", "Nagoya"], correct: 2 },
  { q: "Which instrument has keys, pedals and strings?", a: ["Flute", "Piano", "Drum", "Violin"], correct: 1 },
  { q: "Which metal is liquid at room temperature?", a: ["Iron", "Copper", "Mercury", "Aluminium"], correct: 2 },
  { q: "How many colours are traditionally named in a rainbow?", a: ["Five", "Six", "Seven", "Eight"], correct: 2 },
  { q: "Which continent is the Sahara Desert in?", a: ["Asia", "Africa", "Australia", "Europe"], correct: 1 },
  { q: "What is the chemical symbol for gold?", a: ["Ag", "Go", "Gd", "Au"], correct: 3 },
  { q: "Which bird is famous for mimicking sounds?", a: ["Penguin", "Parrot", "Ostrich", "Swan"], correct: 1 },
  { q: "What is the square root of 144?", a: ["10", "11", "12", "14"], correct: 2 },
  { q: "Which season comes after spring?", a: ["Autumn", "Winter", "Summer", "Monsoon"], correct: 2 },
  { q: "Which is the hardest natural substance?", a: ["Quartz", "Diamond", "Granite", "Topaz"], correct: 1 },
  { q: "How many players are on court for one volleyball team?", a: ["5", "6", "7", "8"], correct: 1 },
  { q: "Which planet has prominent rings?", a: ["Mars", "Saturn", "Venus", "Mercury"], correct: 1 },
  { q: "What do you call a word with the opposite meaning?", a: ["Synonym", "Acronym", "Antonym", "Homonym"], correct: 2 },
  { q: "Which is the largest organ of the human body?", a: ["Heart", "Liver", "Skin", "Lung"], correct: 2 },
  { q: "Which shape has eight sides?", a: ["Hexagon", "Heptagon", "Octagon", "Nonagon"], correct: 2 },
  { q: "Which month has 28 days in a common year?", a: ["January", "February", "March", "April"], correct: 1 },
  { q: "What is the freezing point of water in Celsius?", a: ["0°", "10°", "32°", "100°"], correct: 0 },
  { q: "Which is a primary colour of light?", a: ["Red", "Orange", "Purple", "Brown"], correct: 0 },
  { q: "What is the main language spoken in Brazil?", a: ["Spanish", "Portuguese", "French", "Italian"], correct: 1 }
];
const dilemmas = [
  ["Explore a new country every year", "Master one favourite city"],
  ["Always have the perfect playlist", "Always find the perfect snack"],
  ["A quiet cabin in the hills", "A cosy beach house"],
  ["Read minds for one day", "Speak every language for one day"],
  ["Relive your favourite memory", "Preview one happy future moment"],
  ["Have a pause button for life", "Have a rewind button for life"],
  ["Always arrive 20 minutes early", "Always arrive exactly on time"],
  ["A year of free books", "A year of free movie tickets"],
  ["Understand every animal", "Speak every human language"],
  ["Live in a treehouse", "Live on a houseboat"],
  ["Never lose your keys", "Never forget a name"],
  ["Only listen to new music", "Only rewatch favourite films"],
  ["Explore the deep ocean", "Explore outer space"],
  ["Have a personal chef", "Have a personal driver"],
  ["Take a spontaneous road trip", "Plan a perfect weekend at home"],
  ["Be amazing at every board game", "Be amazing at every sport"],
  ["Get unlimited art supplies", "Get unlimited stationery"],
  ["Always find a parking spot", "Always get the best seat"],
  ["Visit the past for one day", "Visit the future for one day"],
  ["Have a tiny friendly dragon", "Have a clever talking robot"],
  ["Eat breakfast for every meal", "Eat dinner foods for breakfast"],
  ["Never need to charge your phone", "Never need to update your apps"],
  ["Win a treasure hunt", "Solve a great mystery"],
  ["Spend a day in a museum after hours", "Spend a day in an amusement park alone"],
  ["Have perfect memory for faces", "Have perfect memory for songs"],
  ["Always know the best route", "Always know the best restaurant"],
  ["Have a photographic memory", "Learn any skill in a week"], ["Spend a year travelling by train", "Spend a year travelling by ship"], ["Free concert tickets forever", "Free movie tickets forever"], ["Live without social media", "Live without streaming services"], ["Explore a rainforest", "Explore an underwater city"], ["Have a robot cook", "Have a robot clean"], ["Be famous for one talent", "Be quietly brilliant at everything"], ["Take a year off to create", "Take a year off to explore"]
];
const coupleDecks:Record<string,string[]> = {
  "How Well Do You Know Me?": ["What is my ultimate comfort food?","What small thing instantly improves my mood?","Which place would I choose for a spontaneous trip?","What is one thing I am secretly very proud of?","What is my ideal lazy Sunday?","Which song would I never get tired of?","What is one goal I talk about often?","What is my favourite way to unwind?"],
  "Memory Lane": ["Describe your favourite memory of us in three details.","What was your first impression of me?","Which conversation do you still remember clearly?","What is a tiny moment together that made you smile?","Which day would you happily relive?","What was our funniest misunderstanding?"],
  "Dream Date Builder": ["Plan a perfect date with a tiny budget.","Choose: sunrise picnic or midnight drive? Explain your pick.","Design a dream weekend in a city neither of you has visited.","Pick one activity you want us to try together.","What would our themed dinner night look like?"],
  "This or That: Couple Edition": ["Long walk together or cosy movie night?","Matching outfits or matching playlists?","Beach holiday or mountain escape?","Cook together or order a surprise meal?","Plan everything or be spontaneous?","Cute handwritten note or thoughtful voice message?"],
  "Finish My Sentence": ["I feel most appreciated when…","A place I want us to visit is…","One thing that always makes me laugh is…","My perfect day includes…","Something new I want to learn is…","I knew this was a special connection when…"],
  "Guess My Answer": ["Guess my go-to snack. Then reveal the real answer.","Guess which superpower I would choose.","Guess what I would buy first with a surprise bonus.","Guess my most-used emoji.","Guess which fictional world I would visit."],
  "Compliment Challenge": ["Give a specific compliment about something beyond appearance.","Name a quality you admire and share one example.","Describe a moment when I made your day better.","Tell me something you think I am getting better at.","Share one thing you hope I never change."],
  "Would We Rather?": ["Travel for a month with one backpack or stay in a luxury resort?","Adopt a pet together or grow a tiny garden?","Learn a dance together or make a song together?","Explore a new city without a map or plan every stop?","Have a tech-free weekend or a no-plans weekend?"],
  "Future Bucket List": ["Name one new experience to add to our shared bucket list.","What skill would be fun to learn together?","Choose a place for a future weekend adventure.","Invent a yearly tradition just for us.","What is one small goal we could cheer each other on with?"],
  "Emoji Story Guess": ["Send 3 emojis that describe your first impression of me.","Describe a favourite shared moment using only emojis.","Make an emoji clue for your dream date.","Send emojis for a film we should watch together.","Describe your current mood in exactly four emojis.","Use emojis to describe your perfect weekend together.","Make an emoji code for a place you want to visit.","Tell a tiny story about us using six emojis.","Describe a food date using emojis only.","Send emojis for a song that reminds you of us."],
  "Little Life Debates": ["Is a perfect plan better than a spontaneous adventure? Defend your answer.","Would you rather have more time or more energy? Explain.","Is it better to give surprises or receive them?", "Which matters more on a trip: food or views?", "Would you rather revisit a favourite place or discover somewhere new?", "Is a long phone call or a thoughtful text more meaningful?"],
  "Secret Superlatives": ["What award would I win in a silly award show?", "What is my most predictable habit?", "What would my signature entrance music be?", "Which fictional character has my energy?", "What tiny thing am I surprisingly competitive about?", "What would I be famous for in our friend group?"]
};
const friendDecks:Record<string,string[]> = {
  "Most Likely To": ["Who is most likely to become famous?","Who would survive longest on a deserted island?","Who is most likely to laugh at the wrong moment?","Who would accidentally become a millionaire?","Who is most likely to plan a spontaneous trip?","Who would get lost even with GPS?","Who is most likely to adopt five pets?","Who would become the group's detective?","Who is most likely to start a business?","Who would forget why they entered a room?"],
  "Rapid Fire": ["Name 3 things you would take to a deserted island — go!","Say 5 movie titles in 10 seconds.","Name 4 things that are always in your bag.","List 5 foods you could eat every day.","Name 3 fictional characters you'd invite to dinner.","Say 5 countries beginning with a different letter.","Name 4 things that make a perfect weekend."],
  "Word Association": ["Start with SUN. Each player says the first related word that comes to mind.","Start with PIZZA. Keep the chain going without repeating a word.","Start with COLLEGE. Build the funniest word chain you can.","Start with SPACE. You have 3 seconds per turn!","Start with MONSOON. Keep every answer connected."],
  "One-Line Story": ["A mysterious package arrived with everyone's name on it. Start the story — one line per player.","You wake up and discover your pet can talk. Build the story one sentence at a time.","The group accidentally books a trip to the wrong country. What happens next?","A new student knows a secret about the whole group. Continue the story one line each."],
  "Caption Contest": ["Invent the funniest caption for: a cat staring at an empty bowl.","Caption this scene: everyone joined the call but nobody knows why.","Write a dramatic movie title for your last group photo.","Give today's group chat a newspaper headline.","Describe your current mood as a meme caption."],
  "Guess the Person": ["Give 3 clues about a famous person without saying their name. Everyone guesses.","Describe a fictional character using only their habits. Who is it?","Think of someone in the group and give 3 kind, funny clues.","Describe a celebrity's most famous role without naming the film.","Describe a famous athlete without naming their sport.","Give clues for a cartoon character using catchphrases.","Describe a historical figure using three achievements.","Give clues for a singer without mentioning a song title."],
  "Hot Takes": ["Pineapple on pizza: yes or no? Make your case.","Which is better: voice notes or texts?", "Are early mornings overrated?", "Which fictional universe would be best to live in?", "Is sharing food friendship or betrayal?", "Which season has the best vibes?", "Would you rather plan the trip or just show up?", "Which app could you delete for a month?"],
  "Rank It!": ["Rank: beach, mountains, city, countryside.","Rank: pizza, noodles, biryani, burgers.","Rank: comedy, thriller, sci-fi, romance.","Rank: sunrise, sunset, rainy day, starry night.","Rank: road trip, train journey, flight, staycation.","Rank: memes, music, movies, games."],
  "Would You Pick?": ["A free trip with friends or a year of free food?", "Read minds for an hour or become invisible for an hour?", "Be the funniest person in the room or the smartest?", "Have unlimited battery or unlimited mobile data?", "Relive one school day or skip one Monday every month?", "Win every board game or every video game?", "Explore space or the deep sea?", "Have a personal photographer or personal chef?"],
  "Dare the Group": ["Everyone sends their best dramatic movie dialogue.","Change your display name to a silly nickname for one round.","Send a 5-word review of your day.","Describe your room like a luxury hotel listing.","Everyone shares their most-used emoji.","Make up a new holiday and explain how to celebrate it.","Write a tiny poem about the group.","Give the group a ridiculous team slogan."]
};
const shuffled = (length:number) => {
  const order = Array.from({length},(_,i)=>i);
  for (let i=order.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; }
  return order;
};
// Expand each authored deck with distinct, playable prompt combinations.
// Each deck keeps its own 1,000+ item bank and the order array consumes every
// item once before a new shuffled cycle begins.
const expandPrompts = (base:string[], target=1000) => {
  const angles = [
    "answer honestly", "give a funny example", "explain your choice", "tell a short story", "defend your answer", "make it dramatic", "keep it wholesome", "be unexpectedly specific", "convince the group", "give a one-word answer first, then explain"
  ];
  const settings = [
    "on a rainy day", "during a road trip", "at college", "on a dream holiday", "at a family dinner", "in a parallel universe", "during a power cut", "at a sleepover", "on a completely free day", " ten years from now",
    "with your closest friends", "while travelling alone", "at a celebration", "on your first day somewhere new", "during a spontaneous adventure", "if nobody could judge you", "with a tiny budget", "if time paused for an hour", "in your ideal city", "on the funniest day ever"
  ];
  const out=[...base];
  for (let a=0;out.length<target;a++) {
    const source=base[a%base.length];
    const angle=angles[Math.floor(a/ base.length)%angles.length];
    const setting=settings[Math.floor(a/(base.length*angles.length))%settings.length];
    const variation=`${source.replace(/[.!?]+$/,'')} — ${setting}; ${angle}.`;
    if (!out.includes(variation)) out.push(variation);
    if (a>target*base.length*2) break;
  }
  return out;
};
const expandDilemmas = (base:string[][], target=1000) => {
  const settings=["for one year","for one day","on every weekend","on your next holiday","with your best friend","without spending money","if you could keep only one","for the rest of this month","in a dream world","with no preparation"];
  const out=base.map(x=>[...x]);
  for(let i=0;out.length<target;i++) {
    const pair=base[i%base.length]; const suffix=settings[Math.floor(i/base.length)%settings.length];
    const item=[`${pair[0]} (${suffix})`,`${pair[1]} (${suffix})`];
    if(!out.some(x=>x[0]===item[0]&&x[1]===item[1])) out.push(item);
    if(i>target*base.length*2) break;
  }
  return out;
};
const quizBank = [...quiz];
for (let n=1;quizBank.length<1000;n++) {
  const x=n* n + 17*n + 23;
  const a=(x%97)+3, b=((x*7)%89)+2;
  const answer=a+b;
  const q=`Quick maths: what is ${a} + ${b}?`;
  if(!quizBank.some(item=>item.q===q)) quizBank.push({q,a:[String(answer+1),String(answer),String(answer-1),String(answer+2)],correct:1});
}
const expandedDilemmas=expandDilemmas(dilemmas);
for (const name of Object.keys(coupleDecks)) coupleDecks[name]=expandPrompts(coupleDecks[name]);
for (const name of Object.keys(friendDecks)) friendDecks[name]=expandPrompts(friendDecks[name]);
type GameState = { kind: "quiz" | "choice"; round: number; promptRound:number; votes: Record<string, number>; scores: Record<string, number>; answers: Record<string, number>; quizOrder:number[]; choiceOrder:number[]; coupleOrder:number[]; friendOrder:number[]; coupleGame?:string; friendGame?:string };

export function OnlinePartyGames({ initialKind = "quiz", coupleMode = false, initialFriendGame }: { initialKind?: "quiz" | "choice"; coupleMode?:boolean; initialFriendGame?:string }) {
  const client = useRealtimeClient();
  const status = useRealtimeConnectionStatus();
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [ready, setReady] = useState(false);
  const [playerName, setPlayerName] = useState("Friend");
  const [answerDraft, setAnswerDraft] = useState("");
  const [chat, setChat] = useState<{id:string;userId:string;name:string;text:string;time:number}[]>([]);
  const [kind, setKind] = useState<"quiz" | "choice">(initialKind);
  const [state, setState] = useState<GameState>(() => ({ kind: initialKind, round: 0, promptRound:0, votes: {}, scores: {}, answers: {}, quizOrder: shuffled(quizBank.length), choiceOrder: shuffled(expandedDilemmas.length), coupleOrder:shuffled(coupleDecks[Object.keys(coupleDecks)[0]].length), friendOrder:shuffled(friendDecks[initialFriendGame && friendDecks[initialFriendGame] ? initialFriendGame : Object.keys(friendDecks)[0]].length), coupleGame: Object.keys(coupleDecks)[0], friendGame:initialFriendGame && friendDecks[initialFriendGame] ? initialFriendGame : Object.keys(friendDecks)[0] }));
  const quizIndex = state.quizOrder[state.round] ?? 0;
  const choiceIndex = state.choiceOrder[state.round] ?? 0;
  const userId = client.getUserId() || "guest";
  const channel = useMemo(() => ready && code ? channels.room(`party-${code}`) : null, [ready, code]);
  const online = useRealtimePresenceCount(ready ? channels.presence(`party-${code}`) : null);

  useRealtimeChannel(channel, (msg: any) => {
    if (msg?.type === "party-request" && channel) {
      void client.send(channel, { type: "party-sync", state }).catch(() => {});
      return;
    }
    if (msg?.type === "party-sync" && msg.state) setState(msg.state);
    if (msg?.type === "party-chat" && msg.message && typeof msg.message.text === "string") setChat(old => old.some(x => x.id === msg.message.id) ? old : [...old, msg.message].slice(-100));
    if (msg?.type === "party-vote" && typeof msg.userId === "string" && Number.isInteger(msg.choice)) {
      setState(old => {
        if (old.answers[msg.userId] !== undefined) return old;
        const answers = { ...old.answers, [msg.userId]: msg.choice };
        const scores = { ...old.scores };
        if (old.kind === "quiz" && msg.choice === quizBank[old.quizOrder[old.round] ?? 0].correct) scores[msg.userId] = (scores[msg.userId] || 0) + 1;
        return { ...old, answers, votes: old.kind === "choice" ? { ...old.votes, [msg.choice]: (old.votes[msg.choice] || 0) + 1 } : old.votes, scores };
      });
    }
  });

  useEffect(() => {
    if (!ready || !channel || status !== "connected") return;
    const timer = window.setTimeout(() => { void client.send(channel, { type: "party-request" }).catch(() => {}); }, 500);
    return () => window.clearTimeout(timer);
  }, [ready, channel, status, client]);

  const create = () => {
    const next = Array.from(crypto.getRandomValues(new Uint8Array(7))).map(n => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]).join("");
    const selectedFriend=initialFriendGame && friendDecks[initialFriendGame] ? initialFriendGame : Object.keys(friendDecks)[0]; setChat([]); setCode(next); setKind(initialKind); setState({ kind: initialKind, round: 0, promptRound:0, votes: {}, scores: {}, answers: {}, quizOrder: shuffled(quizBank.length), choiceOrder: shuffled(expandedDilemmas.length), coupleOrder:shuffled(coupleDecks[Object.keys(coupleDecks)[0]].length), friendOrder:shuffled(friendDecks[selectedFriend].length), coupleGame:Object.keys(coupleDecks)[0], friendGame:selectedFriend }); setReady(true);
  };
  const join = () => { const next = joinCode.trim().toUpperCase(); if (!/^[A-Z0-9]{7}$/.test(next)) return; setCode(next); setReady(true); };
  const chooseKind = async (next: "quiz" | "choice") => {
    setKind(next); const fresh: GameState = { kind: next, round: 0, promptRound:0, votes: {}, scores: {}, answers: {}, quizOrder: shuffled(quizBank.length), choiceOrder: shuffled(expandedDilemmas.length), coupleOrder:shuffled(coupleDecks[Object.keys(coupleDecks)[0]].length), friendOrder:shuffled(friendDecks[Object.keys(friendDecks)[0]].length), coupleGame:Object.keys(coupleDecks)[0], friendGame:Object.keys(friendDecks)[0] }; setState(fresh);
    if (channel) await client.send(channel, { type: "party-sync", state: fresh }).catch(() => {});
  };
  const vote = async (choice: number) => {
    if (!channel || state.answers[userId] !== undefined) return;
    const msg = { type: "party-vote", userId, choice };
    await client.send(channel, msg).catch(() => {});
    setState(old => {
      if (old.answers[userId] !== undefined) return old;
      const answers = { ...old.answers, [userId]: choice };
      const scores = { ...old.scores };
      if (old.kind === "quiz" && choice === quizBank[old.quizOrder[old.round] ?? 0].correct) scores[userId] = (scores[userId] || 0) + 1;
      return { ...old, answers, votes: old.kind === "choice" ? { ...old.votes, [choice]: (old.votes[choice] || 0) + 1 } : old.votes, scores };
    });
  };
  const nextRound = async () => {
    const nextRoundNumber = state.round + 1;
    const nextPromptRound = state.promptRound + 1;
    const next = { ...state, round: nextRoundNumber, promptRound:nextPromptRound, quizOrder:nextRoundNumber>=state.quizOrder.length?[...state.quizOrder,...shuffled(quizBank.length).filter(i=>i!==state.quizOrder[state.quizOrder.length-1])]:state.quizOrder, choiceOrder:nextRoundNumber>=state.choiceOrder.length?[...state.choiceOrder,...shuffled(expandedDilemmas.length).filter(i=>i!==state.choiceOrder[state.choiceOrder.length-1])]:state.choiceOrder, coupleOrder:nextRoundNumber>=state.coupleOrder.length?[...state.coupleOrder,...shuffled(coupleDecks[state.coupleGame||Object.keys(coupleDecks)[0]].length).filter(i=>i!==state.coupleOrder[state.coupleOrder.length-1])]:state.coupleOrder, friendOrder:nextPromptRound>=state.friendOrder.length?[...state.friendOrder,...shuffled(friendDecks[state.friendGame||Object.keys(friendDecks)[0]].length).filter(i=>i!==state.friendOrder[state.friendOrder.length-1])]:state.friendOrder, votes: {}, answers: {} };
    setState(next); if (channel) await client.send(channel, { type: "party-sync", state: next }).catch(() => {});
  };
  const selectCoupleGame = async (name:string) => { const fresh={...state,coupleGame:name,round:0,promptRound:0,coupleOrder:shuffled(coupleDecks[name].length),answers:{},votes:{}};setState(fresh);if(channel)await client.send(channel,{type:"party-sync",state:fresh}).catch(()=>{}); };
  const selectFriendGame = async (name:string) => { const fresh={...state,friendGame:name,promptRound:0,friendOrder:shuffled(friendDecks[name].length),answers:{},votes:{}};setState(fresh);if(channel)await client.send(channel,{type:"party-sync",state:fresh}).catch(()=>{}); };
  const sendAnswer = async () => { const text = answerDraft.trim(); if (!text || !channel) return; const message={id:`${userId}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,userId,name:playerName.trim()||"Friend",text,time:Date.now()}; setChat(old=>[...old,message].slice(-100)); setAnswerDraft(""); await client.send(channel,{type:"party-chat",message}).catch(()=>{}); };

  return <section style={{ margin: "14px 0", padding: 18, border: "1px solid var(--border)", borderRadius: 16, background: "var(--card)" }}>
    <b>{coupleMode?"Couples Online 💞":"More online games with friends"}</b><p style={{ color: "var(--muted-foreground)", fontSize: 12 }}>{coupleMode?"Two-player games for couples on separate phones. Create a room and share its code.":"Private guest rooms for two or more friends. Share a code; no Floot account is required to join."}</p>
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, marginBottom: 10 }}>{status === "connected" ? <Wifi size={14}/> : <WifiOff size={14}/>} Connection: {status}</div>
    {!ready ? <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Button size="sm" disabled={status !== "connected"} onClick={create}>Create party room</Button><Input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="7-character code"/><Button size="sm" variant="outline" disabled={status !== "connected" || !joinCode.trim()} onClick={join}>Join party</Button></div> : <>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", margin: "12px 0" }}><b>Room {code}</b><Button size="sm" variant="outline" onClick={() => void navigator.clipboard?.writeText(code)}><Copy size={13}/> Copy code</Button><span style={{ fontSize: 11, color: "var(--muted-foreground)" }}><Users size={13} style={{ display: "inline" }}/> {online} online</span></div>
      <label style={{display:"block",fontSize:12,marginBottom:6}}>Your name</label><Input value={playerName} onChange={e=>setPlayerName(e.target.value)} placeholder="Your name" />
      {coupleMode?<><div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:12}}>{Object.keys(coupleDecks).map(name=><Button key={name} size="sm" variant={state.coupleGame===name?"primary":"outline"} onClick={()=>void selectCoupleGame(name)}>{name}</Button>)}</div><small>Couple round {state.round+1} · Fresh shuffle after every full deck</small><h3>{coupleDecks[state.coupleGame||Object.keys(coupleDecks)[0]][state.coupleOrder[state.round]??0]}</h3></>:<div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}><Button size="sm" variant={kind === "quiz" ? "primary" : "outline"} onClick={() => void chooseKind("quiz")}>Quiz Battle</Button><Button size="sm" variant={kind === "choice" ? "primary" : "outline"} onClick={() => void chooseKind("choice")}>Would You Rather?</Button></div>}
      {!coupleMode&&<><div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:12}}>{Object.keys(friendDecks).map(name=><Button key={name} size="sm" variant={state.friendGame===name?"primary":"outline"} onClick={()=>void selectFriendGame(name)}>{name}</Button>)}</div><small>{state.friendGame} · Prompt {state.promptRound+1} / {friendDecks[state.friendGame||Object.keys(friendDecks)[0]].length} · No repeats until deck is exhausted</small><h3>{friendDecks[state.friendGame||Object.keys(friendDecks)[0]][state.friendOrder[state.promptRound]??0]}</h3><p style={{fontSize:12,color:"var(--muted-foreground)"}}>Everyone can answer in the shared room chat below. Quiz Battle and Would You Rather include live voting.</p>{kind === "quiz" ? <><small>Quiz Battle · Question {state.round + 1} / {quizBank.length}</small><h3>{quizBank[quizIndex].q}</h3><div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 8 }}>{quizBank[quizIndex].a.map((answer, i) => <Button key={answer} size="sm" variant="outline" disabled={state.answers[userId] !== undefined} onClick={() => void vote(i)}>{answer}</Button>)}</div><p style={{ fontSize: 12 }}>Your score: {state.scores[userId] || 0} · Answers received: {Object.keys(state.answers).length}</p></> : <><small>Would You Rather? · Round {state.round + 1} / {expandedDilemmas.length}</small><h3>Choose one:</h3><div style={{ display: "grid", gap: 8 }}>{expandedDilemmas[choiceIndex].map((choice, i) => <Button key={choice} variant="outline" disabled={state.answers[userId] !== undefined} onClick={() => void vote(i)}>{choice} · {state.votes[i] || 0} votes</Button>)}</div><p style={{ fontSize: 12 }}>Votes cast: {Object.keys(state.answers).length}</p></>}</>}
      <div style={{border:"1px solid var(--border)",borderRadius:12,padding:12,marginTop:14}}><b>Temporary room chat · Answers everyone can see</b><div style={{maxHeight:240,overflowY:"auto",margin:"10px 0",display:"grid",gap:8}}>{chat.length===0?<p style={{fontSize:12,color:"var(--muted-foreground)"}}>No answers yet. Send the first one!</p>:chat.map(m=><div key={m.id} style={{padding:9,borderRadius:10,background:"var(--background)"}}><b style={{fontSize:12}}>{m.name}</b><p style={{margin:"4px 0",fontSize:13,whiteSpace:"pre-wrap"}}>{m.text}</p><small style={{color:"var(--muted-foreground)"}}>{new Date(m.time).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</small></div>)}</div><div style={{display:"flex",gap:8}}><Input value={answerDraft} onChange={e=>setAnswerDraft(e.target.value)} placeholder="Type your answer…"/><Button size="sm" disabled={!answerDraft.trim()} onClick={()=>void sendAnswer()}>Send</Button></div></div>
      <Button size="sm" style={{ marginTop: 12 } as any} onClick={() => void nextRound()}>Next round <Shuffle size={14}/></Button><Button size="sm" variant="ghost" onClick={() => { setReady(false); setCode(""); setChat([]); }}>Leave room</Button>
    </>}
    <p style={{ color: "var(--muted-foreground)", fontSize: 10 }}>Invite-only. The room is temporary; don't share sensitive information. Both players should use the same game and advance rounds together.</p>
  </section>;
}