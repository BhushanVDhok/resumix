import { ai, model } from "../configs/ai";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const RATE_LIMIT_DELAY_MS = 500;

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function callAI(
  systemPrompt: string,
  userPrompt: string,
  options?: { jsonResponse?: boolean; maxRetries?: number }
): Promise<string> {
  const { jsonResponse = false, maxRetries = 2 } = options ?? {};

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await delay(RATE_LIMIT_DELAY_MS);

      const response = await ai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        ...(jsonResponse && { response_format: { type: "json_object" } }),
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("Empty AI response");
      }
      return content;
    } catch (error) {
      const isLastAttempt = attempt === maxRetries;
      if (isLastAttempt) {
        throw new Error(
          `AI call failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
      await delay(1000 * (attempt + 1));
    }
  }

  throw new Error("AI call failed after retries");
}
