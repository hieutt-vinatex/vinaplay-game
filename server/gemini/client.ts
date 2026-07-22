import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";

/**
 * Lazily-initialized shared Gemini client. Returns null when GEMINI_API_KEY is
 * unset — callers decide whether to hard-fail (play) or degrade (suggest),
 * preserving the original server.ts behavior exactly.
 */
let ai: GoogleGenAI | null = null;
let initialized = false;

export function getGenAI(): GoogleGenAI | null {
  if (!initialized) {
    initialized = true;
    if (env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({
        apiKey: env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return ai;
}
