import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
import { schema } from "./moods_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const checkin = await db.insertInto("moodCheckins").values({ userId: String(user.id), mood: input.mood }).returning(["id", "mood", "createdAt"]).executeTakeFirstOrThrow();
    return new Response(superjson.stringify({ checkin: { ...checkin, id: String(checkin.id) } }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof NotAuthenticatedError ? 401 : error instanceof Error && error.name === "ZodError" ? 400 : 500;
    const errorText = status === 401 ? "Sign in to save your private mood history." : status === 400 ? "Choose a valid mood." : "Could not save your mood check-in.";
    return new Response(superjson.stringify({ error: errorText }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
}
