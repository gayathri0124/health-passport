import Groq from "groq-sdk";

// Initialise the AI client once and reuse across the app.
// Model identifiers are kept here so they are never scattered through business logic.
export const aiClient = new Groq({ apiKey: process.env.AI_API_KEY });

export const AI_TEXT_MODEL = process.env.AI_TEXT_MODEL ?? "llama-3.3-70b-versatile";
export const AI_VISION_MODEL = process.env.AI_VISION_MODEL ?? "meta-llama/llama-4-scout-17b-16e-instruct";
