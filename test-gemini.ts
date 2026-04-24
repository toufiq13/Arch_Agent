import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
console.log("API Key found:", !!apiKey);
const ai = new GoogleGenAI({ apiKey });

async function run() {
  try {
    const res = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: "Hello"
    });
    console.log("Response text:", res.text);
  } catch (e) {
    console.error("Error with gemini-3.1-pro-preview:");
    console.error(e);
  }
}
run();
