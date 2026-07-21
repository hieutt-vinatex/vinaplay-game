import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client safely
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // Health check API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
  });

  // AI Word Chain Game API Endpoint
  app.post("/api/gemini/play", async (req, res) => {
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is not configured. Please add it in the Secrets panel." 
      });
    }

    const { playerWord, lastAiWord, history } = req.body;

    if (!playerWord || typeof playerWord !== "string") {
      return res.status(400).json({ error: "playerWord is required and must be a string." });
    }

    // Clean up input
    const cleanedPlayerWord = playerWord.trim().toLowerCase();
    const cleanLastAiWord = lastAiWord ? lastAiWord.trim().toLowerCase() : "";

    // Instruction to validate and play
    const systemInstruction = `
You are an expert Vietnamese word game arbitrator and player for the word-chain game "Nối Từ" (Nối Từ Ghép Việt).
Rules of the game:
1. Each turn, a player must submit a valid, meaningful Vietnamese compound word (usually 2 syllables, sometimes 3 or 4 syllables, but 2 is standard).
2. If there was a previous word (lastAiWord), the player's word MUST start with the last syllable of that word.
   Example: If lastAiWord was "học tập", the player's word MUST start with "tập", such as "tập làm".
3. The word must be a real Vietnamese word (noun, verb, adjective, etc.) that makes sense, not gibberish or slang.

Your task:
1. Validate the player's word:
   - Does it match the chain rule (starts with the last syllable of lastAiWord)? Note: If lastAiWord is empty (first turn), any valid Vietnamese word is allowed.
   - Is it a real Vietnamese word/phrase with meaning?
2. If valid:
   - Generate a clever, valid Vietnamese response word that starts with the last syllable of the player's word.
   - Provide a short, fun definition or explanation of both words in Vietnamese (under 15 words) to make the game educational.
3. If invalid:
   - Set isValid to false.
   - Provide a friendly, helpful reason in Vietnamese explaining why it is invalid (e.g. "Chữ của bạn phải bắt đầu bằng '...'!" or "'...' không phải là từ tiếng Việt hợp lệ").

Return a JSON object matching this schema:
{
  "isValid": boolean,
  "reason": string (explain why invalid if isValid is false, otherwise empty),
  "aiWord": string (your next word in the chain, empty if isValid is false),
  "meaningPlayer": string (meaning of player's word, empty if invalid),
  "meaningAi": string (meaning of your word, empty if invalid)
}
`;

    const prompt = `
Context of the current game session:
- Previous AI word: "${cleanLastAiWord}"
- Player submitted word: "${cleanedPlayerWord}"
- Game history so far: ${JSON.stringify(history || [])}

Please evaluate this and return the JSON response. Always be cheerful and play like a friendly companion.
`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isValid: { 
                type: Type.BOOLEAN, 
                description: "Whether the player's word is a valid Vietnamese word and starts with the correct syllable" 
              },
              reason: { 
                type: Type.STRING, 
                description: "Explanation of why the player's word was invalid, if applicable" 
              },
              aiWord: { 
                type: Type.STRING, 
                description: "The AI's responding word, starting with the last syllable of the player's word" 
              },
              meaningPlayer: { 
                type: Type.STRING, 
                description: "A brief, 1-sentence definition of the player's word in Vietnamese" 
              },
              meaningAi: { 
                type: Type.STRING, 
                description: "A brief, 1-sentence definition of the AI's responding word in Vietnamese" 
              }
            },
            required: ["isValid", "reason", "aiWord", "meaningPlayer", "meaningAi"]
          }
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText);
      res.json(result);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to generate AI response: " + error.message });
    }
  });

  // Suggest a starting word
  app.get("/api/gemini/suggest", async (req, res) => {
    if (!ai) {
      return res.json({ word: "học tập", meaning: "Học tập là tiếp thu kiến thức." });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: "Gợi ý một từ ghép tiếng Việt đẹp, ngẫu nhiên để bắt đầu trò chơi nối từ. Trả về định dạng JSON: { \"word\": \"từ gợi ý\", \"meaning\": \"định nghĩa ngắn\" }.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              meaning: { type: Type.STRING }
            },
            required: ["word", "meaning"]
          }
        }
      });
      const result = JSON.parse(response.text || "{}");
      res.json(result);
    } catch (e) {
      res.json({ word: "học tập", meaning: "Học tập là tiếp thu kiến thức." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
