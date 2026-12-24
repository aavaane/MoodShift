import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
import { schema } from "./cycle_POST.schema";
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    if (input.action === "settings") {
      const settings = await db.insertInto("cycleSettings").values({ userId: String(user.id), trackingEnabled: input.trackingEnabled, lastPeriodStart: input.lastPeriodStart, averageCycleDays: input.averageCycleDays, averagePeriodDays: input.averagePeriodDays }).onConflict(oc => oc.column("userId").doUpdateSet({ trackingEnabled: input.trackingEnabled, lastPeriodStart: input.lastPeriodStart, averageCycleDays: input.averageCycleDays, averagePeriodDays: input.averagePeriodDays, updatedAt: new Date() })).returningAll().executeTakeFirstOrThrow();
      return new Response(superjson.stringify({ settings }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
    }
    const symptom = await db.insertInto("cycleSymptoms").values({ userId: String(user.id), loggedOn: input.loggedOn, symptom: input.symptom, severity: input.severity, notes: input.notes }).returning(["id", "loggedOn", "symptom", "severity", "notes"]).executeTakeFirstOrThrow();
    return new Response(superjson.stringify({ symptom: { ...symptom, id: String(symptom.id) } }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof NotAuthenticatedError ? 401 : error instanceof Error && error.name === "ZodError" ? 400 : 500;
    return new Response(superjson.stringify({ error: status === 401 ? "Sign in to save private cycle information." : status === 400 ? "Check the cycle information and try again." : "Could not save cycle information." }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
}