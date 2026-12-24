import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  action: z.enum(["chat", "translate", "define"]),
  text: z.string().trim().min(1).max(4000),
  targetLanguage: z.string().trim().max(60).optional(),
});

export type OutputType = { answer: string };

export const postMoodshiftAi = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<OutputType> => {
  const input = schema.parse(body);
  const response = await fetch("/_api/moodshift_ai", {
    method: "POST",
    body: superjson.stringify(input),
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    credentials: "include",
  });
  if (!response.ok) {
    const error = superjson.parse<{ message?: string; code?: string }>(await response.text());
    const exception = new Error(error.message || "MoodShift AI is unavailable right now.");
    (exception as Error & { code?: string }).code = error.code;
    throw exception;
  }
  return superjson.parse<OutputType>(await response.text());
};
