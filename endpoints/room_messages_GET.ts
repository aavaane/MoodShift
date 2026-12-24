import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";

const json = (data: unknown, status = 200) => new Response(superjson.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });

export async function handle(request: Request) {
  try {
    const url = new URL(request.url);
    const room = url.searchParams.get("room") || "";
    const invite = url.searchParams.get("invite") || "";
    if (!/^[a-z0-9-]{1,80}$/.test(room)) return json({ error: "Invalid room." }, 400);
    let session = null;
    try { session = await getServerUserSession(request); } catch { session = null; }
    const guest = (request.headers.get("cookie") || "").split(";").map(v => v.trim()).find(v => /^moodshift_guest_id=[a-f0-9-]{36}$/i.test(v));
    const owner = session ? `user:${session.user.id}` : guest ? `guest:${guest.slice("moodshift_guest_id=".length)}` : "";
    if (!owner) return json({ error: "Refresh to start your private room session." }, 401);
    await sql`CREATE TABLE IF NOT EXISTS moodshift_room_messages (
      id text PRIMARY KEY, room_id text NOT NULL, owner_id text, alias text NOT NULL,
      body text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    )`.execute(db);
    await sql`ALTER TABLE moodshift_room_messages ADD COLUMN IF NOT EXISTS owner_id text`.execute(db);
    await sql`CREATE TABLE IF NOT EXISTS moodshift_room_invites (token text PRIMARY KEY, room_id text NOT NULL, created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`.execute(db);
    const access = invite ? await sql`SELECT token FROM moodshift_room_invites WHERE token = ${invite} AND room_id = ${room} LIMIT 1`.execute(db) : null;
    const shared = !!access?.rows.length;
    const rows = await sql<{id:string;alias:string;body:string;atMs:string|number}>
      `SELECT id, alias, body, (extract(epoch FROM created_at) * 1000)::bigint AS at_ms FROM moodshift_room_messages WHERE room_id = ${room} AND (${shared} OR owner_id = ${owner}) ORDER BY created_at DESC LIMIT 100`.execute(db);
    return json({ messages: rows.rows.reverse().map(row => ({ id: row.id, alias: row.alias, text: row.body, at: Number(row.atMs) })) });
  } catch { return json({ error: "Could not load room history." }, 500); }
}
