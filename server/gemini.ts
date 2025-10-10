import * as fs from "fs";
import { GoogleGenAI, Modality } from "@google/genai";

// DON'T DELETE THIS COMMENT - from javascript_gemini blueprint

let ai: GoogleGenAI;

function getAiClient() {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  }
  return ai;
}

export interface FlashcardPair {
  english: string;
  arabic: string;
  subject?: string;
}

export interface ExtractedContent {
  text: string;
  images?: string[];
  subject?: string;
}

export async function generateFlashcardsFromText(content: ExtractedContent): Promise<FlashcardPair[]> {
  const prompt = `You are an expert educator specializing in biotechnology and life sciences. Create educational flashcards from the following content.

Content: ${content.text}
Subject: ${content.subject || 'Biotechnology'}

Generate 5-8 flashcards with the following requirements:
1. Focus on key concepts, definitions, processes, and important facts
2. Each flashcard should have clear, concise text suitable for study
3. Provide both English and Arabic versions
4. Make them educational and appropriate for university-level biotechnology students
5. Ensure Arabic translations are accurate and use proper scientific terminology

Respond with JSON in this exact format:
{
  "flashcards": [
    {
      "english": "Question or concept in English",
      "arabic": "السؤال أو المفهوم بالعربية",
      "subject": "Specific topic area"
    }
  ]
}`;

  try {
    const response = await getAiClient().models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            flashcards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  english: { type: "string" },
                  arabic: { type: "string" },
                  subject: { type: "string" }
                },
                required: ["english", "arabic"]
              }
            }
          },
          required: ["flashcards"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      const data = JSON.parse(rawJson);
      return data.flashcards || [];
    }
    return [];
  } catch (error) {
    console.error('Error generating flashcards:', error);
    throw new Error(`Failed to generate flashcards: ${error}`);
  }
}

export async function chatWithAI(message: string, context?: string): Promise<string> {
  const systemPrompt = `You are a helpful AI study assistant specializing in biotechnology and life sciences. 
  You can help students understand complex concepts, explain scientific terms, and answer questions in both English and Arabic.
  
  Guidelines:
  - Provide clear, educational explanations
  - Use examples when helpful
  - If asked in Arabic, respond in Arabic
  - If asked in English, respond in English
  - For biotechnology topics, be accurate and use proper scientific terminology
  - Be encouraging and supportive to help students learn
  
  ${context ? `Context: ${context}` : ''}`;

  try {
    const response = await getAiClient().models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: message,
    });

    return response.text || "I'm sorry, I couldn't process your request right now.";
  } catch (error) {
    console.error('Error in AI chat:', error);
    throw new Error(`Failed to process chat message: ${error}`);
  }
}

export async function analyzeImageForFlashcards(imagePath: string): Promise<ExtractedContent> {
  const imageBytes = fs.readFileSync(imagePath);

  const contents = [
    {
      inlineData: {
        data: imageBytes.toString("base64"),
        mimeType: "image/jpeg",
      },
    },
    `Analyze this scientific image and extract educational content suitable for biotechnology students. 
    Focus on:
    - Key concepts, processes, or structures shown
    - Scientific terminology and definitions
    - Important facts or relationships depicted
    - Any text, labels, or diagrams present
    
    Provide detailed, educational content that can be used to create study flashcards.`,
  ];

  try {
    const response = await getAiClient().models.generateContent({
      model: "gemini-2.5-pro",
      contents: contents,
    });

    const text = response.text || "";
    return {
      text,
      subject: "Image Analysis - Biotechnology"
    };
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw new Error(`Failed to analyze image: ${error}`);
  }
}

export async function translateText(text: string, targetLanguage: 'arabic' | 'english'): Promise<string> {
  const prompt = targetLanguage === 'arabic' 
    ? `Translate the following text to Arabic, maintaining scientific accuracy and using proper Arabic scientific terminology: ${text}`
    : `Translate the following Arabic text to English, maintaining scientific accuracy: ${text}`;

  try {
    const response = await getAiClient().models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || text;
  } catch (error) {
    console.error('Error translating text:', error);
    return text; // Return original if translation fails
  }
}