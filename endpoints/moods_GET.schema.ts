import superjson from "superjson";
export type MoodCheckin = { id: string; mood: string; createdAt: Date };
export const getMoods = async (init?: RequestInit): Promise<{ checkins: MoodCheckin[] }> => {
  const response = await fetch("/_api/moods", { method: "GET", ...init, credentials: "include" });
  const result = superjson.parse<{ checkins?: MoodCheckin[]; error?: string }>(await response.text());
  if (!response.ok) throw new Error(result.error || "Could not load mood history.");
  return { checkins: result.checkins ?? [] };
};
