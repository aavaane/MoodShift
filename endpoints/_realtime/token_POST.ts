import { createToken } from "@floot/realtime";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";

// Mints a realtime token for the current connection. Who the user is and which
// channels they may access are both yours to set.
//
// Identity (userId — what presence reports as online). Pick a source:
//  - logged-in: read your session, e.g.
//      const userId = (await getServerSession(request))?.user.id;
//  - anonymous: an id you generate (crypto.randomUUID()). To keep it stable across
//      reconnects, persist it — e.g. set + read a cookie here, or have the client
//      store it and send it (see the next option).
//  - from the client: add fields to the schema (token_POST.schema), read them off
//      the request body here, and pass them where RealtimeClient calls
//      postRealtimeToken().
const json = (data: unknown, status = 200) =>
  new Response(superjson.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export async function handle(request: Request) {
  let session;
  try { session = await getServerUserSession(request); } catch { session = null; }
  // Public MoodShift rooms and game invites support guests. Give each browser a
  // stable, random identity cookie; never use an email, profile name, or IP.
  const cookies = request.headers.get("cookie") || "";
  const guestCookie = cookies.split(";").map(x => x.trim()).find(x => x.startsWith("moodshift_guest_id="));
  const guestId = guestCookie?.slice("moodshift_guest_id=".length) || crypto.randomUUID();
  const userId = session ? String(session.user.id) : `guest_${guestId}`;

  // Grant only the channels this user may access, matching your channels.* builders.
  // Shared rooms: ["room:*", "__presence:*"] is enough — the room code is the join secret.
  // Private/role-scoped apps (logins, per-user data): grant specific ids from the
  // session/role — e.g. an operator gets the team/presence channels, a customer gets
  // only its own thread. Don't grant a blanket "topic:*" or an internal presence
  // channel to everyone; that's how every user ends up subscribed to every thread.
  const channels: string[] = ["room:*", "__presence:*"];

  const result = await createToken({ userId, channels, ttlSeconds: 3600 });
  if (!result.ok) {
    return json({ error: result.error.message }, 500);
  }
  const response = json({ token: result.token, wssEndpoint: result.wssEndpoint, userId });
  if (!session && !guestCookie) response.headers.append("Set-Cookie", `moodshift_guest_id=${guestId}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=31536000`);
  return response;
}
