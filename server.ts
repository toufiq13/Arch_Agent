import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { client as connectGradio } from "@gradio/client";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // ─── AI Chat via HuggingFace Inference API (FREE with HF_TOKEN) ───
  const HF_TOKEN = process.env.HF_TOKEN;
  const HF_MODEL = "Qwen/Qwen2.5-72B-Instruct";
  const HF_CHAT_URL = `https://router.huggingface.co/v1/chat/completions`;

  if (HF_TOKEN) {
    console.log(`[AI] HuggingFace token found — using ${HF_MODEL} for chat`);
  } else {
    console.log("[AI] ⚠️ No HF_TOKEN — chat API will not work!");
  }

  app.post("/api/chat", async (req, res) => {
    const { messages, stream } = req.body;

    if (!HF_TOKEN) {
      return res.status(500).json({ error: "No HF_TOKEN configured in .env" });
    }

    try {
      const hfRes = await fetch(HF_CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${HF_TOKEN}`,
        },
        body: JSON.stringify({
          model: HF_MODEL,
          messages,
          stream: !!stream,
          max_tokens: 2048,
        }),
      });

      if (!hfRes.ok) {
        const err = await hfRes.text();
        console.error("[AI] HuggingFace error:", err);
        return res.status(hfRes.status).json({ error: `HuggingFace: ${err}` });
      }

      if (stream) {
        // Forward SSE stream to client
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        const reader = hfRes.body as any;
        
        // Node.js readable stream from fetch
        for await (const chunk of reader) {
          const text = typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString();
          res.write(text);
        }
        res.end();
      } else {
        // Non-streaming: forward JSON response
        const data = await hfRes.json();
        res.json(data);
      }
    } catch (e: any) {
      console.error("[AI] Chat error:", e.message);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Image Generation via HuggingFace FLUX (FREE) ─────────────────
  const HF_IMAGE_URL = "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell";

  app.post("/api/generate-image", async (req, res) => {
    const { prompt, seed } = req.body;

    if (!HF_TOKEN) {
      return res.status(500).json({ error: "No HF_TOKEN configured" });
    }

    try {
      console.log(`[Image] Generating (seed=${seed || 'random'})...`);

      const fullPrompt = `A professional, highly detailed architectural visualization featuring: ${prompt}. Photorealistic render, 8k resolution, cinematic lighting, architectural photography style, detailed textures, interior design focus, realistic shadows.`;

      const hfRes = await fetch(HF_IMAGE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${HF_TOKEN}`,
        },
        body: JSON.stringify({
          inputs: fullPrompt,
          parameters: {
            seed: seed || Math.floor(Math.random() * 999999),
            num_inference_steps: 4,
          },
        }),
      });

      if (!hfRes.ok) {
        const err = await hfRes.text();
        console.error("[Image] HuggingFace error:", err.substring(0, 200));
        return res.status(hfRes.status).json({ error: `Image generation failed: ${err.substring(0, 200)}` });
      }

      const arrayBuffer = await hfRes.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mimeType = hfRes.headers.get("content-type") || "image/png";
      const dataUrl = `data:${mimeType};base64,${base64}`;

      console.log(`[Image] ✅ Generated: ${(arrayBuffer.byteLength / 1024).toFixed(0)} KB`);
      res.json({ imageUrl: dataUrl });
    } catch (e: any) {
      console.error("[Image] Error:", e.message);
      res.status(500).json({ error: e.message });
    }
  });

  // API route for 3D generation using TRELLIS (Microsoft) on Hugging Face Spaces — FREE, no API key needed
  app.post("/api/generate-3d", async (req, res) => {
    const { imageUrl } = req.body;

    try {
      console.log("[3D] Preparing image...");

      // Convert base64 data URL to a Blob for Gradio upload
      let imageBlob: Blob;
      if (typeof imageUrl === 'string' && imageUrl.startsWith('data:')) {
        const parts = imageUrl.split(',');
        if (parts.length === 2) {
          const mimeMatch = parts[0].match(/:(.*?);/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
          const buffer = Buffer.from(parts[1], 'base64');
          imageBlob = new Blob([buffer], { type: mimeType });
        } else {
          throw new Error("Invalid base64 image format");
        }
      } else {
        // Fetch image from URL
        const response = await fetch(imageUrl);
        const arrayBuffer = await response.arrayBuffer();
        const mimeType = response.headers.get('content-type') || 'image/png';
        imageBlob = new Blob([Buffer.from(arrayBuffer)], { type: mimeType });
      }

      console.log("[3D] Connecting to Microsoft TRELLIS Space...");
      const hfToken = process.env.HF_TOKEN;
      const appClient = await connectGradio("microsoft/TRELLIS", {
        token: (hfToken || undefined) as `hf_${string}` | undefined
      });
      if (hfToken) {
        console.log("[3D] Using authenticated HuggingFace token for higher quota");
      } else {
        console.log("[3D] WARNING: No HF_TOKEN set — anonymous quota is very limited. Get a free token at https://huggingface.co/settings/tokens");
      }

      // Step 1: Start a session (required by the space)
      console.log("[3D] Starting session...");
      await appClient.predict("/start_session", []);

      // Step 2: Preprocess the image
      console.log("[3D] Preprocessing image...");
      const preprocessed = await appClient.predict("/preprocess_image", [imageBlob]);
      const processedImage = (preprocessed.data as any)[0];
      console.log("[3D] Image preprocessed successfully");

      // Step 3: Generate 3D model from image
      // API: image_to_3d(image, gallery, state, seed, ss_guidance, ss_steps, slat_guidance, slat_steps, algo)
      console.log("[3D] Generating 3D model (this takes ~30-60 seconds)...");
      const result = await appClient.predict("/image_to_3d", [
        processedImage,   // image (preprocessed)
        [],               // gallery (multi-images, empty for single)
        null,             // state
        0,                // seed
        7.5,              // SS guidance strength
        12,               // SS sampling steps
        3.0,              // SLAT guidance strength
        12,               // SLAT sampling steps
        "stochastic"      // multi-image algorithm
      ]);

      console.log("[3D] 3D model generated! Extracting GLB...");
      const stateData = (result.data as any)[0];

      // Step 4: Extract GLB mesh
      // API: extract_glb(state, simplify, texture_size)
      const glbResult = await appClient.predict("/extract_glb", [
        stateData,   // state from image_to_3d
        0.95,        // simplify (0.95 = minimal simplification, keeps detail)
        1024         // texture size (1024 = high quality)
      ]);

      console.log("[3D] GLB extracted! Downloading...");
      
      // glbResult.data[0] is the model viewer data, glbResult.data[1] is the download button data
      const glbData = (glbResult.data as any)[0];
      const downloadData = (glbResult.data as any)[1];
      
      // Try to get the URL from either the model viewer or download button
      let glbUrl: string | null = null;
      
      if (downloadData && typeof downloadData === 'object' && downloadData.url) {
        glbUrl = downloadData.url;
      } else if (glbData && typeof glbData === 'object' && glbData.url) {
        glbUrl = glbData.url;
      } else if (typeof glbData === 'string') {
        glbUrl = glbData;
      } else if (typeof downloadData === 'string') {
        glbUrl = downloadData;
      }

      if (!glbUrl) {
        console.log("[3D] GLB result data:", JSON.stringify(glbResult.data, null, 2).substring(0, 500));
        throw new Error("Could not find GLB download URL in response");
      }

      // If it's a relative path, make it absolute
      if (glbUrl.startsWith('/')) {
        glbUrl = `https://microsoft-trellis.hf.space${glbUrl}`;
      }

      console.log("[3D] Downloading GLB from:", glbUrl.substring(0, 80) + "...");
      const fileResponse = await fetch(glbUrl);
      if (!fileResponse.ok) {
        throw new Error(`Failed to download GLB: ${fileResponse.status} ${fileResponse.statusText}`);
      }
      
      const arrayBuffer = await fileResponse.arrayBuffer();
      const modelBuffer = Buffer.from(arrayBuffer);
      console.log(`[3D] GLB downloaded: ${(modelBuffer.length / 1024 / 1024).toFixed(2)} MB`);
      
      const base64Model = `data:model/gltf-binary;base64,${modelBuffer.toString('base64')}`;
      
      console.log("[3D] ✅ 3D generation complete!");
      res.json({ modelUrl: base64Model });
    } catch (e: any) {
      console.error("[3D] ❌ Error:", e.message || e);
      res.status(500).json({ error: "3D generation failed: " + (e.message || String(e)) });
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
