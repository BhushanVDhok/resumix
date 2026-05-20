import OpenAI from "openai";

const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
const baseURL =
  process.env.GEMINI_BASE_URL ||
  process.env.OPENAI_BASE_URL ||
  "https://generativelanguage.googleapis.com/v1beta/openai";

const model =
  process.env.AI_MODEL || process.env.OPENAI_MODEL || "gemini-1.5-flash";

if (!apiKey) {
  console.warn(
    "GEMINI_API_KEY or OPENAI_API_KEY not set. AI features will fail."
  );
}

const ai = new OpenAI({
  apiKey: apiKey ?? "not-set",
  baseURL,
});

export { ai, model };
