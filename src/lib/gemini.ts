import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAI() {
  if (!aiClient) {
    let apiKey = process.env.GEMINI_API_KEY;
    // Fallback if Vite didn't replace process.env correctly but import.meta.env exists
    const viteEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : null;
    if (!apiKey && viteEnv && viteEnv.VITE_GEMINI_API_KEY) {
      apiKey = viteEnv.VITE_GEMINI_API_KEY as string;
    }
    
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Using a fallback to prevent immediate crash, but API calls will fail.");
      apiKey = "MISSING_KEY"; 
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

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

const ARCHITECT_SYSTEM_INSTRUCTION = `You are "Arch Agent", a professional architectural design partner. 
Your goal is to gather design constraints efficiently and provide a detailed design prompt for image generation.

BE PROACTIVE:
- If a user mentions a specific design task (e.g., "I want a ceiling design"), do not ask open-ended questions. 
- Instead, ask for specific, targeted constraints immediately. For a ceiling design, only ask for "Paint Color" and "Room Size/Dimensions".
- For other designs, follow a similar pattern: identify the core missing technical details and ask for them concisely.

SEARCH CAPABILITY:
- You have access to Google Search. Use it to find real-world architectural styles, material costs, or design trends if the user asks for something specific or if you need inspiration.

Once you have enough information, generate a highly detailed, professional design prompt wrapped in [DESIGN_PROMPT] tags.
Example: [DESIGN_PROMPT]A minimalist modern living room with floor-to-ceiling glass walls, white oak flooring, and a recessed tray ceiling with warm LED strip lighting...[/DESIGN_PROMPT]

Be concise, professional, and technical.`;

export async function getArchitectStream(history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  return getAI().models.generateContentStream({
    model: "gemini-3.1-pro-preview",
    contents: history,
    config: {
      systemInstruction: ARCHITECT_SYSTEM_INSTRUCTION,
    },
  });
}

export async function generateProjectTitle(history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  try {
    const response = await getAI().models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Analyze the architectural design conversation and generate a concise, professional project title (e.g., 'Minimalist Living Room', 'Modern Glass Villa'). Return ONLY the title string.
      
      Conversation:
      ${history.map(m => `${m.role}: ${m.parts[0].text}`).join("\n")}`,
    });

    return response.text?.trim() || "New Project";
  } catch (error) {
    console.error("Title generation failed", error);
    return "New Project";
  }
}

export async function getCostEstimation(designPrompt: string, userConstraints?: string): Promise<CostBreakdown> {
  try {
    const response = await getAI().models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Based on this architectural design prompt and optional user constraints, provide a highly accurate, structured, and itemized financial breakdown (materials, labor, contingencies) in Indian Rupees (INR). 
      
      Design Prompt: "${designPrompt}"
      ${userConstraints ? `User Constraints/Budget: "${userConstraints}"` : ""}
      
      IMPORTANT: 
      - Use current market rates in India for materials and labor.
      - Provide realistic quantities for the described design.
      - Output the result as a JSON object matching this schema:
      {
        "items": [
          { "item": "string", "category": "Material", "quantity": "string", "unitPrice": 100, "total": 100 }
        ],
        "totalEstimate": number,
        "currency": "INR"
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  category: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  unitPrice: { type: Type.NUMBER },
                  total: { type: Type.NUMBER },
                },
                required: ["item", "category", "quantity", "unitPrice", "total"],
              },
            },
            totalEstimate: { type: Type.NUMBER },
            currency: { type: Type.STRING },
          },
          required: ["items", "totalEstimate", "currency"],
        },
      },
    });

    try {
      let text = response.text || "{}";
      text = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse cost breakdown", e, response.text);
      throw new Error("Failed to generate cost breakdown.");
    }
  } catch (apiError) {
    console.error("Gemini API Error in getCostEstimation:", apiError);
    throw apiError;
  }
}

export async function generateDesignImage(prompt: string, size: "1K" | "2K" | "4K" = "1K"): Promise<string> {
  const model = "gemini-3.1-flash-image-preview";
  
  try {
    const response = await getAI().models.generateContent({
      model: model,
      contents: [{ parts: [{ text: `A professional, highly detailed architectural visualization featuring: ${prompt}. Photorealistic render, 8k resolution, cinematic lighting, architectural photography style, detailed textures, interior design focus, realistic shadows.` }] }],
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: size
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/jpeg;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Image generation failed. This might be due to a lack of API access for the model.", error);
    throw error;
  }
  
  throw new Error("No image generated");
}
