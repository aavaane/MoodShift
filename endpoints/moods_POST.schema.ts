import { z } from "zod";
import superjson from "superjson";
export const schema = z.object({ mood: z.enum(["Good", "Calm", "Loved", "Okay", "Low", "Overwhelmed"]) });
export type OutputType = { checkin: { id: string; mood: string; createdAt: Date } };
export const postMood = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/moods", { method: "POST", body: superjson.stringify(schema.parse(body)), ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) }, credentials: "include" });
  const result = superjson.parse<OutputType & { error?: string }>(await response.text());
  if (!response.ok) throw new Error(result.error || "Could not save your mood check-in.");
  return result;
};
