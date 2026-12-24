import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});
export type OutputType = { entries: { id: string; title: string; content: string; createdAt: Date; updatedAt: Date }[] };
export const getDiary = async (_body: z.infer<typeof schema> = {}, init?: RequestInit): Promise<OutputType> => {
  const result = await fetch("/_api/diary", { method: "GET", ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  if (!result.ok) { const e = superjson.parse<{error:string}>(await result.text()); throw new Error(e.error); }
  return superjson.parse<OutputType>(await result.text());
};
