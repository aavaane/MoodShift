import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const settings = await db.selectFrom("cycleSettings").selectAll().where("userId", "=", String(user.id)).executeTakeFirst();
    const symptoms = await db.selectFrom("cycleSymptoms").select(["id", "loggedOn", "symptom", "severity", "notes"]).where("userId", "=", String(user.id)).orderBy("loggedOn", "desc").limit(60).execute();
    return new Response(superjson.stringify({ settings: settings ?? null, symptoms: symptoms.map(x => ({ ...x, id: String(x.id) })) }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof NotAuthenticatedError ? 401 : 500;
    return new Response(superjson.stringify({ error: status === 401 ? "Sign in to access private cycle tracking." : "Could not load cycle information." }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
}
