import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // ─── AI Chat via Google Gemini API (FREE tier) ────────────────────
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const GEMINI_MODEL = "gemini-1.5-flash";

  let ai: GoogleGenAI | null = null;

  if (GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    console.log(`[AI] Gemini API key found — using ${GEMINI_MODEL} for chat`);
  } else {
    console.log("[AI] ⚠️ No GEMINI_API_KEY — chat API will not work!");
  }

  app.post("/api/chat", async (req, res) => {
    const { messages, stream } = req.body;

    if (!ai) {
      return res.status(500).json({ error: "No GEMINI_API_KEY configured in .env" });
    }

    try {
      // Separate the system instruction from the conversation messages
      let systemInstruction: string | undefined;
      const conversationMessages: { role: string; parts: { text: string }[] }[] = [];

      for (const msg of messages) {
        if (msg.role === "system") {
          systemInstruction = msg.content;
        } else {
          conversationMessages.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
          });
        }
      }

      if (stream) {
        // Streaming mode
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        const response = await ai.models.generateContentStream({
          model: GEMINI_MODEL,
          contents: conversationMessages,
          config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 2048,
          },
        });

        for await (const chunk of response) {
          const text = chunk.text || "";
          if (text) {
            const sseData = JSON.stringify({
              choices: [{ delta: { content: text } }]
            });
            res.write(`data: ${sseData}\n\n`);
          }
        }
        res.write("data: [DONE]\n\n");
        res.end();
      } else {
        // Non-streaming mode
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: conversationMessages,
          config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 2048,
          },
        });

        const text = response.text || "";
        res.json({
          choices: [{
            message: { role: "assistant", content: text }
          }]
        });
      }
    } catch (e: any) {
      console.error("[AI] Chat error:", e.message);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Image Generation via Pollinations.ai (FREE) ─────────────────
  app.post("/api/generate-image", async (req, res) => {
    const { prompt, seed } = req.body;

    try {
      const useSeed = seed || Math.floor(Math.random() * 999999);
      console.log(`[Image] Generating via Pollinations.ai (seed=${useSeed})...`);

      const fullPrompt = `A professional, highly detailed architectural visualization featuring: ${prompt}. Photorealistic render, 8k resolution, cinematic lighting, architectural photography style, detailed textures, interior design focus, realistic shadows.`;
      const encodedPrompt = encodeURIComponent(fullPrompt);
      
      // Pollinations URL directly returns the image
      const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${useSeed}&width=1024&height=1024&nologo=true`;
      
      // We can fetch the image to proxy it back as base64 like before,
      // or just return the URL. The frontend handles base64 currently, let's proxy it:
      const hfRes = await fetch(imageUrl);

      if (!hfRes.ok) {
        const err = await hfRes.text();
        console.error("[Image] Pollinations error:", err.substring(0, 200));
        return res.status(hfRes.status).json({ error: `Image generation failed: ${err.substring(0, 200)}` });
      }

      const arrayBuffer = await hfRes.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mimeType = hfRes.headers.get("content-type") || "image/jpeg";
      const dataUrl = `data:${mimeType};base64,${base64}`;

      console.log(`[Image] ✅ Generated: ${(arrayBuffer.byteLength / 1024).toFixed(0)} KB`);
      res.json({ imageUrl: dataUrl });
    } catch (e: any) {
      console.error("[Image] Error:", e.message);
      res.status(500).json({ error: e.message });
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
