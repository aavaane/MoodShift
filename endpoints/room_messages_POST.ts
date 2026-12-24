import superjson from "superjson";
import { z } from "zod";
import { sql } from "kysely";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("clear"), room: z.string().regex(/^[a-z0-9-]{1,80}$/) }),
  z.object({ action: z.literal("invite"), room: z.string().regex(/^[a-z0-9-]{1,80}$/) }),
  z.object({ action: z.literal("send"), room: z.string().regex(/^[a-z0-9-]{1,80}$/), invite: z.string().optional(), id: z.string().min(8).max(80), alias: z.string().trim().min(1).max(40), text: z.string().trim().min(1).max(1000), at: z.number().int().positive() })
]);
const json = (data: unknown, status = 200) => new Response(superjson.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function handle(request: Request) {
  try {
    let session = null;
    try { session = await getServerUserSession(request); } catch { session = null; }
    const guest = (request.headers.get("cookie") || "").split(";").map(v => v.trim()).find(v => /^moodshift_guest_id=[a-f0-9-]{36}$/i.test(v));
    if (!session && !guest) return json({ error: "Refresh to start your guest session, then try again." }, 401);
    const input = schema.parse(superjson.parse(await request.text()));
    await sql`CREATE TABLE IF NOT EXISTS moodshift_room_messages (
      id text PRIMARY KEY, room_id text NOT NULL, owner_id text, alias text NOT NULL,
      body text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    )`.execute(db);
    await sql`ALTER TABLE moodshift_room_messages ADD COLUMN IF NOT EXISTS owner_id text`.execute(db);
    const owner = session ? `user:${session.user.id}` : `guest:${guest!.slice("moodshift_guest_id=".length)}`;
    await sql`CREATE TABLE IF NOT EXISTS moodshift_room_invites (token text PRIMARY KEY, room_id text NOT NULL, created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`.execute(db);
    if (input.action === "invite") {
      const ownsRoom = await sql`SELECT id FROM moodshift_room_messages WHERE room_id = ${input.room} AND owner_id = ${owner} LIMIT 1`.execute(db);
      if (!ownsRoom.rows.length) return json({ error: "Send a message in your private room before inviting someone." }, 403);
      const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      await sql`INSERT INTO moodshift_room_invites (token, room_id, created_by) VALUES (${token}, ${input.room}, ${owner})`.execute(db);
      return json({ invite: token });
    }
    if (input.action === "clear") {
      await sql`DELETE FROM moodshift_room_messages WHERE room_id = ${input.room} AND owner_id = ${owner}`.execute(db);
      return json({ ok: true });
    }
    if (input.invite) {
      const access = await sql`SELECT token FROM moodshift_room_invites WHERE token = ${input.invite} AND room_id = ${input.room} LIMIT 1`.execute(db);
      if (!access.rows.length) return json({ error: "This invitation is invalid or has expired." }, 403);
    }
    await sql`INSERT INTO moodshift_room_messages (id, room_id, owner_id, alias, body, created_at)
      VALUES (${input.id}, ${input.room}, ${owner}, ${input.alias}, ${input.text}, to_timestamp(${input.at} / 1000.0))
      ON CONFLICT (id) DO NOTHING`.execute(db);
    return json({ ok: true });
  } catch (error) {
    const status = error instanceof z.ZodError ? 400 : 500;
    return json({ error: status === 400 ? "Check your message and try again." : "Could not save this message." }, status);
  }
}
