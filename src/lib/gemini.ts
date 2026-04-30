import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

// The API key is injected by the environment.
export const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export interface GenerateSetOptions {
  mode?: "flashcards" | "quiz";
  customPrompt?: string;
}

export async function generateFlashcards(
  topic: string,
  count: number = 10,
  fileContent?: string,
  options: GenerateSetOptions = {}
): Promise<Omit<Flashcard, "id">[]> {
  try {
    const mode = options.mode ?? "flashcards";
    const promptType = mode === "quiz" ? "quiz questions" : "educational flashcards";
    const pairNames = mode === "quiz"
      ? "Use `term` for the question and `definition` for the correct answer"
      : "Use `term` for the concept and `definition` for the explanation";

    let prompt = `Create a set of ${count} ${promptType} about the following topic: "${topic}". ${pairNames}. Keep each entry concise, clear, and suitable for active recall.`;
    
    if (fileContent) {
      prompt = `Based strictly on the following document, create a set of ${count} ${promptType}. ${pairNames}. Focus on the most testable and high-yield concepts in the text.\n\nDocument text:\n${fileContent.substring(0, 50000)}\n\n(Note: you may return fewer than ${count} entries if the source is too short.)`;
    }

    if (options.customPrompt?.trim()) {
      prompt += `\n\nAdditional user instructions:\n${options.customPrompt.trim()}`;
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
    if (!Array.isArray(parsed)) {
      throw new Error("Model returned an invalid response format.");
    }
    return parsed;
  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw new Error("Failed to generate flashcards. Please try again.");
  }
}
