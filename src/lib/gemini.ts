import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

// The API key is injected by the environment.
export const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function generateFlashcards(
  topic: string,
  count: number = 10,
  fileContent?: string
): Promise<Omit<Flashcard, "id">[]> {
  try {
    let prompt = `Create a set of ${count} educational flashcards about the following topic: "${topic}". Provide a clear term and a concise definition for each.`;
    
    if (fileContent) {
      prompt = `Based strictly on the following document, create a set of ${count} educational flashcards. Focus on the main topics and concepts covered in the text.\n\nDocument text:\n${fileContent.substring(0, 50000)}\n\n(Note: you may extract less than ${count} if the document is too short)`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: {
                type: Type.STRING,
                description: "The term, concept, or question.",
              },
              definition: {
                type: Type.STRING,
                description: "The definition, explanation, or answer.",
              },
            },
            required: ["term", "definition"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated.");
    }
    
    const parsed = JSON.parse(text);
    return parsed;
  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw new Error("Failed to generate flashcards. Please try again.");
  }
}
