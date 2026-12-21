import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Send, UserRound, EyeOff, Bot, Loader2, Trash2, LockKeyhole, UserPlus } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";
import superjson from "superjson";

type RoomMessage = { id: string; text: string; alias: string; at: number };

function relativeTime(timestamp: number) {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 45) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  if (seconds < 172800) return "Yesterday";
  return new Date(timestamp).toLocaleDateString();
}

export function CommunityRoom({ name, onBack }: { name: string; onBack: () => void }) {
  const [anonymous, setAnonymous] = useState(true);
  const [displayName, setDisplayName] = useState("Your name");
  const [guestAlias] = useState(() => `Guest ${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
  const alias = anonymous ? guestAlias : displayName.trim() || guestAlias;
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiAuto, setAiAuto] = useState(false);
  const [inviteToken, setInviteToken] = useState(() => new URLSearchParams(window.location.search).get("invite") || "");
  const [inviteLoading, setInviteLoading] = useState(false);
  const roomId = useMemo(() => `community-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`, [name]);
  const mediationReady = new Set(messages.filter(m => m.text.toLowerCase().includes("i agree to ai mediation")).map(m => m.alias)).size >= 2;

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    const load = () => fetch(`/_api/room_messages?room=${encodeURIComponent(roomId)}${inviteToken ? `&invite=${encodeURIComponent(inviteToken)}` : ""}`, { credentials: "include", cache: "no-store" })
      .then(async response => { const data = superjson.parse<{messages?:RoomMessage[];error?:string}>(await response.text()); if (!response.ok) throw new Error(data.error || "History unavailable"); if (active) setMessages(data.messages || []); })
      .catch(() => { if (active) setMessages([]); })
      .finally(() => { if (active) setHistoryLoading(false); });
    void load();
    const refresh = () => { if (active) void load(); };
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, [roomId, inviteToken]);

  const inviteSomeone = async () => {
    setInviteLoading(true);
    try {
      const response = await fetch("/_api/room_messages", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ action: "invite", room: roomId }) });
      const data = superjson.parse<{invite?:string;error?:string}>(await response.text());
      if (!response.ok || !data.invite) throw new Error(data.error || "Could not create an invitation.");
      const url = new URL(window.location.href); url.searchParams.set("room", name); url.searchParams.set("invite", data.invite); url.hash = "join";
      await navigator.clipboard.writeText(url.toString());
      window.alert("Private invitation link copied. Only someone with this link can enter the shared room.");
    } catch (error) { window.alert(error instanceof Error ? error.message : "Could not create an invitation."); }
    finally { setInviteLoading(false); }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    const message = { type: "community-message", id: crypto.randomUUID(), text: text.slice(0, 1000), alias, at: Date.now() };
    setMessages(old => [...old.slice(-99), message]);
    setDraft("");
    try {
      const response = await fetch("/_api/room_messages", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ action: "send", room: roomId, invite: inviteToken || undefined, id: message.id, alias: message.alias, text: message.text, at: message.at }) });
      if (!response.ok) { const data = superjson.parse<{error?:string}>(await response.text()); throw new Error(data.error || "Message could not be saved"); }
      if (aiAuto) void askCompanion([...messages, message]);
    }
    catch { setMessages(old => old.filter(item => item.id !== message.id)); setDraft(text); }
  };
  const clearChat = async () => {
    if (!window.confirm(`Delete your saved chat history in ${name}? This cannot be undone.`)) return;
    try {
      const response = await fetch("/_api/room_messages", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ action: "clear", room: roomId }) });
      const data = superjson.parse<{error?:string}>(await response.text());
      if (!response.ok) throw new Error(data.error || "Could not clear chat.");
      setMessages([]);
    } catch (error) { window.alert(error instanceof Error ? error.message : "Could not clear chat. Please try again."); }
  };
  const askCompanion = async (conversation: RoomMessage[] = messages) => {
    if (aiLoading) return;
    const consentCount = new Set(conversation.filter(m => m.text.toLowerCase().includes("i agree to ai mediation")).map(m => m.alias)).size;
    if (name === "Argument Solver" && consentCount < 2) return;
    setAiEnabled(true); setAiLoading(true);
    try {
      const transcript = conversation.slice(-12).map(m => `${m.alias}: ${m.text}`).join("\n");
      const rolePrompt = name === "Argument Solver" ? "You are a skilled, neutral mediator facilitating a real conversation, not delivering a generic advice paragraph. Read the whole transcript and respond to the actual details. First identify who has spoken and what each person says happened; do not assume two aliases prove two different people. If one side has not shared yet, invite the other person to share without interruption. If both have shared but important facts are unclear, ask only ONE specific, open clarifying question and say who should answer. When enough detail exists, briefly and fairly summarise each person's perspective, name the concrete disagreement and any shared needs, then ask both to correct anything you misunderstood before suggesting solutions. Only after both confirm the summary, offer two or three practical, balanced options and ask which feels acceptable to each person. Continue from their replies instead of restarting. Never decide a winner, assign blame, pressure forgiveness or push reconciliation. Detect each speaker's language from their own messages; use simple language both can understand, and when they use different languages provide a short parallel summary in both languages. If fear, threats, coercion, abuse or controlling behaviour appear, stop joint mediation and prioritise private safety support; do not recommend confronting the unsafe person." : `Be a warm, concise, non-judgmental AI companion in MoodShift's ${name} community room. Detect the language the person is using and reply naturally in that language. Invite conversation without pressure and be sensitive to the room topic. If this is the beginning, welcome the user and ask what is on their mind.`;
      const response = await fetch("/_api/moodshift_ai", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ action: "chat", text: `You are MoodShift AI, clearly labelled and never pretending to be human. ${rolePrompt}\nRecent room conversation:\n${transcript || "No messages yet."}\nPlease respond in your role.` }) });
      const data = superjson.parse<{answer?:string;message?:string}>(await response.text());
      if (!response.ok || !data.answer) throw new Error(data.message || "AI companion is unavailable right now.");
      const aiMessage = { id: `ai-${crypto.randomUUID()}`, text: data.answer!, alias: "MoodShift AI · companion", at: Date.now() };
      const saved = await fetch("/_api/room_messages", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ action: "send", room: roomId, invite: inviteToken || undefined, id: aiMessage.id, alias: aiMessage.alias, text: aiMessage.text, at: aiMessage.at }) });
      if (!saved.ok) throw new Error("The AI reply could not be saved to this room.");
      setMessages(old => [...old, aiMessage]);
    } catch { setMessages(old => [...old, { id: `ai-error-${Date.now()}`, text: "I couldn't join the conversation just now. Please try again in a little while.", alias: "MoodShift AI · companion", at: Date.now() }]); }
    finally { setAiLoading(false); }
  };
  return <section style={{ margin: "18px 0", padding: 20, border: "1px solid var(--border)", borderRadius: 18, background: "var(--card)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <div><Button size="sm" variant="ghost" onClick={onBack}><ArrowLeft size={14}/> All rooms</Button><h2 style={{ margin: "10px 0 4px" }}>{name}</h2><p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: 12 }}>You're joining as {alias}.</p></div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12, color: "var(--muted-foreground)" }}><LockKeyhole size={14}/> {inviteToken ? "Private · invite access" : "Private until you invite someone"}<Button size="sm" variant="outline" disabled={inviteLoading || !!inviteToken} onClick={() => void inviteSomeone()}><UserPlus size={13}/>{inviteLoading ? "Creating…" : "Invite someone"}</Button></div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 14, padding: 12, borderRadius: 12, background: "var(--background)" }}><b style={{ fontSize: 12 }}>Your room identity</b><Button size="sm" variant={anonymous ? "primary" : "outline"} onClick={() => setAnonymous(true)}><EyeOff size={13}/> Anonymous</Button><Button size="sm" variant={!anonymous ? "primary" : "outline"} onClick={() => setAnonymous(false)}><UserRound size={13}/> Show name</Button>{!anonymous && <Input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Display name"/>}</div>
    <div aria-live="polite" style={{ height: 300, overflowY: "auto", margin: "16px 0", padding: 12, borderRadius: 12, background: "var(--background)", border: "1px solid var(--border)" }}>
      {historyLoading ? <p style={{ textAlign: "center", marginTop: 100, color: "var(--muted-foreground)", fontSize: 13 }}>Loading recent room messages…</p> : messages.length === 0 ? <p style={{ textAlign: "center", marginTop: 100, color: "var(--muted-foreground)", fontSize: 13 }}>A fresh start. Say hello, or just listen for a while.</p> : messages.map(message => <div key={message.id} style={{ marginBottom: 12, maxWidth: "85%", marginLeft: message.alias === alias ? "auto" : 0, textAlign: message.alias === alias ? "right" : "left" }}><small style={{ color: "var(--muted-foreground)", display: "flex", alignItems: "center", justifyContent: message.alias === alias ? "flex-end" : "flex-start", gap: 5 }}>{message.alias.startsWith("MoodShift AI") && <Bot size={12}/>} {message.alias} · {relativeTime(message.at)}</small><div style={{ display: "inline-block", padding: "9px 12px", borderRadius: 12, background: message.alias === alias ? "var(--accent)" : "var(--card)", border: "1px solid var(--border)", textAlign: "left", overflowWrap: "anywhere", fontSize: 13 }}>{message.text}</div></div>)}
    </div>
    {(aiEnabled || aiAuto || name === "Argument Solver") && <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12, padding: 12, borderRadius: 12, background: "var(--background)" }}><Bot size={18}/><span style={{ flex: 1, fontSize: 12, color: "var(--muted-foreground)" }}>{name === "Argument Solver" ? "This is your private reflection space. AI mediation between people is not available in a personal room." : aiAuto ? "AI companion is on and will respond after your messages." : "Invite the clearly labelled AI companion into your private conversation."}</span>{name !== "Argument Solver" && <Button size="sm" variant={aiAuto ? "primary" : "outline"} onClick={() => setAiAuto(value => !value)}>{aiAuto ? "Turn off auto AI" : "AI replies automatically"}</Button>}<Button size="sm" variant="outline" disabled={aiLoading || name === "Argument Solver"} onClick={() => void askCompanion()}>{aiLoading ? <Loader2 size={13} className="animate-spin"/> : <Bot size={13}/>} {aiLoading ? "AI is replying…" : "Ask AI now"}</Button></div>}
    <div style={{ display: "flex", gap: 8 }}><Input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write privately…" onKeyDown={e => { if (e.key === "Enter") void send(); }} maxLength={1000}/><Button onClick={() => void send()} disabled={!draft.trim()}><Send size={14}/> Send</Button></div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}><p style={{ color: "var(--muted-foreground)", fontSize: 11, lineHeight: 1.5, flex: 1 }}>Private by default. Invited participants and the clearly labelled AI companion can join. Messages refresh automatically. Anonymous is the default; showing a display name is optional.</p><Button size="sm" variant="outline" onClick={() => void clearChat()}><Trash2 size={13}/> Clear my chat</Button></div>
  </section>;
}