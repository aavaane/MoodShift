import React, { useEffect, useMemo, useState } from "react";
import { Copy, Dices, Gamepad2, RotateCcw, Users, Wifi, WifiOff } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";
import { useRealtimeChannel, useRealtimeClient, useRealtimeConnectionStatus } from "./FlootRealtimeProvider";
import { channels } from "../helpers/realtimeChannels";

type Mark = "X" | "O" | "";
type Mode = "offline" | "computer" | "online";
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(b: Mark[]) { for (const [a,c,d] of wins) if (b[a] && b[a]===b[c] && b[a]===b[d]) return b[a]; return b.every(Boolean) ? "draw" : ""; }
function computerMove(board: Mark[]): number {
  const canWin = (mark: Mark) => { for (let i=0;i<9;i++) if (!board[i]) { const b=[...board]; b[i]=mark; if(winner(b)===mark)return i; } return -1; };
  const win=canWin("O"); if(win>=0)return win; const block=canWin("X"); if(block>=0)return block;
  if(!board[4])return 4; const corners=[0,2,6,8].filter(i=>!board[i]); if(corners.length)return corners[Math.floor(Math.random()*corners.length)];
  const edges=[1,3,5,7].filter(i=>!board[i]); return edges[0]??-1;
}

export function PlayTogether({ initialMode = "offline" }: { initialMode?: Mode }) {
  const [mode,setMode]=useState<Mode>(initialMode);
  const [board,setBoard]=useState<Mark[]>(Array(9).fill(""));
  const [turn,setTurn]=useState<Mark>("X");
  const [role,setRole]=useState<Mark>("X");
  const [roomCode,setRoomCode]=useState("");
  const [joinCode,setJoinCode]=useState("");
  const [roomReady,setRoomReady]=useState(false);
  const [notice,setNotice]=useState("Choose a mode and make your first move.");
  const client=useRealtimeClient();
  const status=useRealtimeConnectionStatus();
  const channel=useMemo(()=>mode==="online"&&roomReady&&roomCode?channels.room(roomCode):null,[mode,roomReady,roomCode]);
  const result=winner(board);

  useRealtimeChannel(channel,(msg:any)=>{
    if(msg?.type==="tic-tac-toe-request" && mode==="online" && role==="X" && channel){
      void client.send(channel,{type:"tic-tac-toe",board,turn,note:"Current game state shared."}).catch(()=>setNotice("Could not share the current board. Check your connection."));
      return;
    }
    if(!msg||msg.type!=="tic-tac-toe"||!Array.isArray(msg.board)||msg.board.length!==9)return;
    setBoard(msg.board); setTurn(msg.turn); setNotice(msg.note||"Your opponent moved.");
  });

  useEffect(()=>{ if(mode!=="online") { setRoomReady(false); setRoomCode(""); } },[mode]);
  useEffect(()=>{
    if(mode!=="online"||!roomReady||role!=="O"||!channel)return;
    const timer=window.setTimeout(()=>{void client.send(channel,{type:"tic-tac-toe-request"}).catch(()=>setNotice("Could not request the current game. Check your connection."));},350);
    return ()=>window.clearTimeout(timer);
  },[mode,roomReady,role,channel,client]);

  const reset=async()=>{
    const empty:Mark[]=Array(9).fill(""); setBoard(empty);setTurn("X");setNotice("New round — X starts.");
    if(mode==="online"&&channel) { try { await client.send(channel,{type:"tic-tac-toe",board:empty,turn:"X",note:"New round started."}); } catch { setNotice("Could not sync the reset. Check your connection."); } }
  };

  const startRoom=()=>{const code=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(n=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n%32]).join("");setRoomCode(code);setRole("X");setBoard(Array(9).fill(""));setTurn("X");setRoomReady(true);setNotice("Room created. Share the code with one friend.");};
  const joinRoom=()=>{const code=joinCode.trim().toUpperCase();if(!/^[A-Z0-9]{8}$/.test(code)){setNotice("Enter the 8-character room code.");return;}setRoomCode(code);setRole("O");setBoard(Array(9).fill(""));setTurn("X");setRoomReady(true);setNotice("Joined as O. Wait for X to make the first move.");};

  const move=async(index:number)=>{
    if(board[index]||result|| (mode==="online"&&(!roomReady||turn!==role)) )return;
    if(mode==="computer"&&turn!=="X")return;
    const mark=turn;const next=[...board];next[index]=mark;const nextTurn:Mark=mark==="X"?"O":"X";
    setBoard(next);setTurn(nextTurn);
    if(mode==="online"&&channel){try{await client.send(channel,{type:"tic-tac-toe",board:next,turn:nextTurn,note:`${mark} played.`});}catch{setNotice("Move could not sync. Check your connection.");}}
    if(mode==="computer"&& !winner(next)){
      window.setTimeout(()=>{const aiIndex=computerMove(next);if(aiIndex<0)return;const ai=[...next];ai[aiIndex]="O";setBoard(ai);setTurn("X");},280);
    }
  };

  return <section style={{margin:"22px 0",padding:22,border:"1px solid var(--border)",borderRadius:18,background:"var(--card)"}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}><span style={{width:40,height:40,borderRadius:12,display:"grid",placeItems:"center",background:"var(--accent)",color:"var(--primary)"}}><Gamepad2/></span><div><div style={{fontSize:10,letterSpacing:1.5,color:"var(--muted-foreground)"}}>PLAY TOGETHER</div><h2 style={{fontSize:25,margin:"2px 0"}}>Tiny games. Big rivalry.</h2></div></div>
    <p style={{color:"var(--muted-foreground)",fontSize:12}}>Play on one device, challenge the computer, or invite a friend online.</p>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"14px 0"}}>{([{id:"offline",label:"Same device"},{id:"computer",label:"Vs computer"},{id:"online",label:"Online friend"}] as const).map(x=><Button key={x.id} size="sm" variant={mode===x.id?"primary":"outline"} onClick={()=>setMode(x.id)}>{x.label}</Button>)}</div>
    {mode==="online"&&<div style={{padding:14,background:"var(--accent)",borderRadius:12,marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:7,fontSize:11,marginBottom:10}}>{status==="connected"?<Wifi size={15}/>:<WifiOff size={15}/>} Online guest connection: {status}{status!=="connected"&&" · reconnecting; check your internet"}</div>
      {!roomReady?<div style={{display:"flex",gap:8,flexWrap:"wrap"}}><Button size="sm" disabled={status!=="connected"} onClick={startRoom}>Create private room</Button><Input value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="8-character code"/><Button size="sm" variant="outline" disabled={status!=="connected"} onClick={joinRoom}>Join room</Button></div>:<div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}><b>Room code: {roomCode}</b><Button size="sm" variant="outline" onClick={()=>{void navigator.clipboard?.writeText(roomCode);setNotice("Room code copied.")}}><Copy size={13}/> Copy code</Button><span style={{fontSize:10}}>You are {role}. Share this code with your friend.</span></div>}
    </div>}
    {mode!=="online"||roomReady?<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,margin:"12px 0"}}><b>{result?result==="draw"?"It's a draw!":`${result} wins!`:mode==="computer"?turn==="X"?"Your turn · X":"Computer is thinking · O":mode==="online"?turn===role?`Your turn · ${role}`:`Waiting for ${turn}`:`${turn}'s turn`}</b><Button size="sm" variant="outline" onClick={()=>void reset()}><RotateCcw size={13}/> Restart</Button></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(64px,100px))",gap:7,justifyContent:"center"}}>{board.map((v,i)=><button key={i} onClick={()=>void move(i)} disabled={!!v||!!result||(mode==="computer"&&turn==="O")||(mode==="online"&&(!roomReady||turn!==role))} aria-label={`Square ${i+1}${v?`, ${v}`:""}`} style={{height:82,borderRadius:13,border:"1px solid var(--border)",background:"var(--background)",color:v==="X"?"var(--primary)":"var(--foreground)",fontSize:34,fontWeight:700,cursor:"pointer"}}>{v}</button>)}</div>
      <p aria-live="polite" style={{textAlign:"center",fontSize:11,color:"var(--muted-foreground)",marginTop:12}}>{notice}</p>
    </>:<p style={{fontSize:12}}>Create a room or join a friend's room to start playing online.</p>}
    <div style={{borderTop:"1px solid var(--border)",marginTop:16,paddingTop:13,display:"flex",gap:8,alignItems:"center",fontSize:11,color:"var(--muted-foreground)"}}><Dices size={15}/> Tic-Tac-Toe is playable now. Ludo and more party games are next in the game collection.</div>
  </section>;
}
