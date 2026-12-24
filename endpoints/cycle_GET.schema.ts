import superjson from "superjson";
export const getCycle = async (init?: RequestInit): Promise<{ settings: { trackingEnabled: boolean; lastPeriodStart: Date | string | null; averageCycleDays: number; averagePeriodDays: number } | null; symptoms: { id: string; loggedOn: Date | string; symptom: string; severity: number; notes: string }[] }> => {
  const response = await fetch("/_api/cycle", { method: "GET", ...init, credentials: "include" });
  const result = superjson.parse<{ settings?: any; symptoms?: any[]; error?: string }>(await response.text());
  if (!response.ok) throw new Error(result.error || "Could not load cycle information.");
  return { settings: result.settings ?? null, symptoms: result.symptoms ?? [] };
};
