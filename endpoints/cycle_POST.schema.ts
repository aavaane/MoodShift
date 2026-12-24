import { z } from "zod";
import superjson from "superjson";
export const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("settings"), trackingEnabled: z.boolean(), lastPeriodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(), averageCycleDays: z.number().int().min(15).max(60), averagePeriodDays: z.number().int().min(1).max(15) }),
  z.object({ action: z.literal("symptom"), loggedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), symptom: z.string().trim().min(1).max(80), severity: z.number().int().min(1).max(5), notes: z.string().max(1000).default("") }),
]);
export const postCycle = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<{ settings?: any; symptom?: any }> => {
  const response = await fetch("/_api/cycle", { method: "POST", body: superjson.stringify(schema.parse(body)), ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) }, credentials: "include" });
  const result = superjson.parse<{ settings?: any; symptom?: any; error?: string }>(await response.text());
  if (!response.ok) throw new Error(result.error || "Could not save cycle information.");
  return result;
};
