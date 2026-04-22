import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ArciResponse {
  fact: string;
  scientificContext: string;
  logistics: string;
}

export async function getArchitecturalInsights(monumentName: string): Promise<ArciResponse> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide structural and architectural insights for the historical monument: ${monumentName}. 
      Include a short "Scientific Fact", a "Structural Logistics" explanation (how it was built/why it stands), and "Historic Context".
      Format as JSON with keys: "fact", "scientificContext", "logistics".`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      fact: "The structure uses advanced load-bearing techniques for its era.",
      scientificContext: "The scientific logistics behind this structure involve complex geometry and material science.",
      logistics: "Centuries-old construction methods utilized local resources with precision engineering."
    };
  }
}

export async function identifyLandmarkFromImage(base64Image: string): Promise<string | null> {
  try {
    const imageData = base64Image.split(',')[1] || base64Image;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: imageData
            }
          },
          {
            text: "Identify this historical monument. Return ONLY the ID from this list: colosseum, taj-mahal, parthenon, pyramids, machu-picchu, great-wall, statue-liberty. If unsure, return the closest match. If it's none of them, return 'unknown'."
          }
        ]
      }
    });

    const identifiedId = response.text?.trim().toLowerCase();
    if (identifiedId && identifiedId !== 'unknown') {
      return identifiedId;
    }
    return null;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return null;
  }
}

export async function askArchitectBot(query: string, context?: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are Arci, an expert architectural historian AI assistant.
      User context: ${context || "Exploring general architectural history"}.
      User question: ${query}`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Bot Error:", error);
    return "I'm having trouble connecting to the historical archives. Please try again in a moment.";
  }
}
