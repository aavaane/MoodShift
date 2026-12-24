import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  kind: z.enum(["QUOTE", "JOKE", "FACT"]),
  topic: z.string().trim().min(1).max(80).default("Random facts"),
  exclude: z.array(z.string().max(500)).max(40).default([]),
});

export type DiscoverItem = { kind: string; topic: string; title: string; by: string; tone: "lavender" | "peach" | "mint" | "blue" };
export const postDiscoverGenerate = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<{ items: DiscoverItem[] }> => {
  const response = await fetch("/_api/discover_generate", { method: "POST", body: superjson.stringify(schema.parse(body)), ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) }, credentials: "include" });
  const result = superjson.parse<{ items?: DiscoverItem[]; error?: string; code?: string }>(await response.text());
  if (!response.ok) { const error = new Error(result.error || "Could not load more Discover posts."); (error as Error & { code?: string }).code = result.code; throw error; }
  return { items: result.items ?? [] };
};
