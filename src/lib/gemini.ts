// AI Chat via our own server → HuggingFace Inference API (FREE)
// Images via Pollinations.ai (FREE, no key)

export interface DesignConstraints {
  projectType: string;
  dimensions?: string;
  materials?: string[];
  colorPalette?: string[];
  style?: string;
}

export interface CostItem {
  item: string;
  category: "Material" | "Labor" | "Contingency";
  quantity: string;
  unitPrice: number;
  total: number;
}

export interface CostBreakdown {
  items: CostItem[];
  totalEstimate: number;
  currency: string;
}

// ─── Chat via our server (proxies to HuggingFace) ───────────────────
async function aiChat(messages: any[]): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, stream: false })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Chat API error: ${err.error || res.statusText}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// ─── Streaming Chat via our server ──────────────────────────────────
async function* aiStream(messages: any[]): AsyncGenerator<{ text: string }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, stream: true })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Chat API error: ${err.error || res.statusText}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ') && line !== 'data: [DONE]') {
        try {
          const json = JSON.parse(line.slice(6));
          const text = json.choices?.[0]?.delta?.content || '';
          if (text) yield { text };
        } catch { /* skip malformed SSE chunks */ }
      }
    }
  }
}

// ─── System Prompt ──────────────────────────────────────────────────
const ARCHITECT_SYSTEM_INSTRUCTION = `You are "Arch Agent", a professional architectural design partner. 
Your goal is to gather design constraints efficiently and provide a detailed design prompt for image generation.

BE PROACTIVE:
- If a user mentions a specific design task (e.g., "I want a ceiling design"), do not ask open-ended questions. 
- Instead, ask for specific, targeted constraints immediately. For a ceiling design, only ask for "Paint Color" and "Room Size/Dimensions".
- For other designs, follow a similar pattern: identify the core missing technical details and ask for them concisely.

Once you have enough information, generate a highly detailed, professional design prompt wrapped in [DESIGN_PROMPT] tags.
Example: [DESIGN_PROMPT]A minimalist modern living room with floor-to-ceiling glass walls, white oak flooring, and a recessed tray ceiling with warm LED strip lighting...[/DESIGN_PROMPT]

Be concise, professional, and technical.`;

/**
 * Convert our internal message format to chat messages format.
 */
function formatHistory(history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  return history.map(msg => ({
    role: msg.role === "model" ? "assistant" : "user",
    content: msg.parts.map(p => p.text).join("\n")
  }));
}

/**
 * Streams the architect chat response.
 */
export async function* getArchitectStream(history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  const messages = [
    { role: "system", content: ARCHITECT_SYSTEM_INSTRUCTION },
    ...formatHistory(history)
  ];
  yield* aiStream(messages);
}

/**
 * Generate a concise project title from the conversation.
 */
export async function generateProjectTitle(history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  try {
    const messages = [
      { role: "system", content: "Analyze the architectural design conversation and generate a concise, professional project title (e.g., 'Minimalist Living Room', 'Modern Glass Villa'). Return ONLY the title string." },
      ...formatHistory(history)
    ];
    const result = await aiChat(messages);
    return result?.trim() || "New Project";
  } catch (error) {
    console.error("Title generation failed", error);
    return "New Project";
  }
}

/**
 * Get a detailed cost estimation in JSON format.
 */
export async function getCostEstimation(designPrompt: string, userConstraints?: string): Promise<CostBreakdown> {
  const messages = [
    {
      role: "system",
      content: `You are an expert architectural cost estimator. Return ONLY a valid JSON object matching this exact structure, no markdown fences, no extra text:
{
  "items": [
    { "item": "string", "category": "Material", "quantity": "string", "unitPrice": 100, "total": 100 }
  ],
  "totalEstimate": 0,
  "currency": "INR"
}
category must be one of: "Material", "Labor", or "Contingency".`
    },
    {
      role: "user",
      content: `Based on this architectural design prompt and optional user constraints, provide a highly accurate, structured, and itemized financial breakdown in Indian Rupees (INR).
          
Design Prompt: "${designPrompt}"
${userConstraints ? `User Constraints/Budget: "${userConstraints}"` : ""}

IMPORTANT: Use current market rates in India for materials and labor. Return ONLY the JSON object.`
    }
  ];

  try {
    let text = await aiChat(messages);
    text = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse cost breakdown", e);
    throw new Error("Failed to generate cost breakdown.");
  }
}

/**
 * Generate a SINGLE architectural design image via our server (HuggingFace FLUX).
 */
export async function generateDesignImage(prompt: string, size: "1K" | "2K" | "4K" = "1K", seed?: number): Promise<string> {
  const useSeed = seed ?? Math.floor(Math.random() * 999999);
  console.log(`[Image] Generating via server (seed=${useSeed})...`);

  const res = await fetch('/api/generate-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, seed: useSeed })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Image generation failed: ${err.error || res.statusText}`);
  }

  const data = await res.json();
  console.log("[Image] ✅ Generated successfully");
  return data.imageUrl;
}

/**
 * Generate MULTIPLE design image variants in parallel.
 */
export async function generateMultipleDesignImages(
  prompt: string,
  count: number = 4,
  size: "1K" | "2K" | "4K" = "1K"
): Promise<string[]> {
  console.log(`[Image] Generating ${count} design variants...`);

  const baseSeed = Math.floor(Math.random() * 100000);
  const seeds = Array.from({ length: count }, (_, i) => baseSeed + i * 77777);

  const results = await Promise.allSettled(
    seeds.map(seed => generateDesignImage(prompt, size, seed))
  );

  const images = results
    .filter((r): r is PromiseFulfilledResult<string> => r.status === 'fulfilled')
    .map(r => r.value);

  if (images.length === 0) {
    throw new Error("All image generation attempts failed");
  }

  console.log(`[Image] ✅ ${images.length}/${count} variants generated successfully`);
  return images;
}

// ─── Enhance Prompt with Style Keywords (from StudioAI) ─────────────
/**
 * Takes a simple user prompt and style keywords, and enhances them into a
 * highly detailed, professional-grade prompt for AI image generation.
 * Uses the chat API to leverage Gemini for intelligent prompt engineering.
 * SAFE: Never throws — always returns a valid prompt string.
 */
export async function enhancePrompt(userPrompt: string, styleKeywords: string): Promise<string> {
  // Always return the original prompt as a minimum
  if (!userPrompt || !userPrompt.trim()) return userPrompt || '';
  
  try {
    const messages = [
      {
        role: "system",
        content: `You are a professional architectural and interior design prompt engineer. 
        Your task is to take a simple user prompt and a style preference, and combine them into a highly detailed, professional-grade prompt for an AI image generator to create a stunning architectural visualization.
        The output should describe lighting, materials, composition, and specific architectural details.
        Return ONLY the enhanced prompt string. No conversational filler.`
      },
      {
        role: "user",
        content: `User Wish: ${userPrompt}\nStyle: ${styleKeywords}\n\nReturn ONLY the enhanced prompt string.`
      }
    ];
    const result = await aiChat(messages);
    const enhanced = result?.trim();
    // Only use the enhanced result if it's non-empty and actually has meaningful content
    return (enhanced && enhanced.length > 10) ? enhanced : userPrompt;
  } catch (error) {
    console.warn("[Style] Prompt enhancement failed, using original prompt:", error);
    return userPrompt;
  }
}

