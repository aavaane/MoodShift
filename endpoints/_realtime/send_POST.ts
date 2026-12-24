import { publish } from "@floot/realtime";
import { schema } from "./send_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";

// The browser POSTs here and you publish server-side after authorizing the user.
//
// Security: this can publish to any of your app's channels, so authenticate the
// user and check they may publish to the channel before enabling. Ships disabled —
// add your check, then set AUTH_IMPLEMENTED to true.
const AUTH_IMPLEMENTED = true;

const json = (data: unknown, status = 200) =>
  new Response(superjson.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export async function handle(request: Request) {
  const input = schema.parse(superjson.parse(await request.text()));
  // The client batches: a request carries one message or several (in order).
  const messages = "messages" in input ? input.messages : [input];

  if (!AUTH_IMPLEMENTED) return json({ error: "Realtime is disabled." }, 501);
  let session = null;
  try { session = await getServerUserSession(request); } catch { session = null; }
  const guestCookie = (request.headers.get("cookie") || "").split(";").map(x => x.trim()).find(x => /^moodshift_guest_id=[a-f0-9-]{36}$/i.test(x));
  if (!session && !guestCookie) return json({ error: "Your guest session is not ready. Refresh this page and try again." }, 401);

  const allowedChannel = (channel: string) => /^room:(?:[A-Z0-9]{8}|community-[a-z0-9-]{1,80}|party-[A-Z0-9]{7})$/.test(channel);
  const validEvent = (data: unknown) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    const event = data as Record<string, unknown>;
    if (event.type === "community-message") return typeof event.id === "string" && event.id.length <= 80 && typeof event.text === "string" && event.text.trim().length > 0 && event.text.length <= 1000 && typeof event.alias === "string" && event.alias.length <= 40 && typeof event.at === "number";
    if (event.type === "tic-tac-toe-request" || event.type === "party-request") return true;
    if (event.type === "tic-tac-toe") return Array.isArray(event.board) && event.board.length === 9 && event.board.every(v => v === "" || v === "X" || v === "O") && (event.turn === "X" || event.turn === "O");
    if (event.type === "party-vote") return typeof event.userId === "string" && event.userId.length <= 100 && Number.isInteger(event.choice) && Number(event.choice) >= 0 && Number(event.choice) <= 3;
    if (event.type === "party-sync") return !!event.state && typeof event.state === "object" && !Array.isArray(event.state) && JSON.stringify(event.state).length <= 12000;
    return false;
  };
  if (!messages.every(m => allowedChannel(m.channel) && validEvent(m.data))) return json({ error: "This room event is not allowed. Check the invitation code and try again." }, 400);

  // Publish in order within each channel (subscribers see them in send order);
  // different channels go out in parallel.
  const byChannel = new Map<string, unknown[]>();
  for (const m of messages) {
    const list = byChannel.get(m.channel) ?? [];
    list.push(m.data);
    byChannel.set(m.channel, list);
  }
  let delivered = 0;
  const failures: string[] = [];
  await Promise.all(
    Array.from(byChannel, async ([channel, datas]) => {
      for (const data of datas) {
        const result = await publish(channel, data);
        if (result.ok) delivered += result.delivered;
        else failures.push(result.error.message);
      }
    }),
  );
  if (failures.length > 0) {
    return json({ error: failures[0] }, 500);
  }
  return json({ ok: true, delivered });
}
