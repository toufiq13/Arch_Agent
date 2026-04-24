import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { client } from "@gradio/client";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for 3D generation
  app.post("/api/generate-3d", async (req, res) => {
    const { imageUrl } = req.body;
    const hfToken = process.env.HUGGINGFACE_API_KEY;
    
    if (!hfToken) {
      return res.status(500).json({ error: "Hugging Face API key not configured" });
    }

    try {
      console.log("Connecting to TRELLIS...");
      const appClient = await client("microsoft/TRELLIS", { hf_token: hfToken } as any);
      
      let imageInput = imageUrl;
      if (typeof imageUrl === 'string' && imageUrl.startsWith('data:')) {
         const parts = imageUrl.split(',');
         if (parts.length === 2) {
             const mimeMatch = parts[0].match(/:(.*?);/);
             const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
             const buffer = Buffer.from(parts[1], 'base64');
             imageInput = new Blob([buffer], { type: mimeType });
         }
      }

      console.log("Sending image to TRELLIS...");
      // For image_to_3d, the parameters are:
      // image, multiimages, is_multiimage, seed, ss_guidance_strength, ss_sampling_steps, slat_guidance_strength, slat_sampling_steps, multiimage_algo
      const result = await appClient.predict("/image_to_3d", [
        imageInput,
        [], // multiimages
        false, // is_multiimage
        0, // seed
        7.5, // ss_guidance_strength (default 7.5)
        12, // ss_sampling_steps (default 12)
        3.0, // slat_guidance_strength (default 3.0)
        12, // slat_sampling_steps (default 12)
        "stochastic" // multiimage_algo
      ]);

      console.log("Generating high quality textured mesh...");
      const stateDict = (result.data as any)[0];
      
      // Call extract_glb
      // inputs = [state, mesh_simplify, texture_size]
      const glbResult = await appClient.predict("/extract_glb", [
        stateDict,
        0.95, // mesh_simplify: minimal simplification
        1024  // texture_size: high res 1024 (default is usually 1024)
      ]);
      
      // extract_glb returns Tuple[str, str], we take the download_glb path (the second one)
      const outputUrl = (glbResult.data as any)[1].url || (glbResult.data as any)[0].url || ((glbResult.data as any)[0] as any)?.path;
      
      console.log("Downloading GLB from HuggingFace...", outputUrl);
      const fileResponse = await fetch(outputUrl);
      const arrayBuffer = await fileResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Model = `data:model/gltf-binary;base64,${buffer.toString('base64')}`;

      res.json({ modelUrl: base64Model });
    } catch (e) {
      console.error("3D generation error", e);
      res.status(500).json({ error: "3D generation failed" });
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
