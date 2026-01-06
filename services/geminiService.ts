
import { GoogleGenAI, Type } from "@google/genai";
import { EventType, AIAssistantResponse } from "../types";

export const getSmartEstimation = async (
  description: string,
  eventType: EventType,
  guestCount: number
): Promise<AIAssistantResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this event description and provide a suggested budget breakdown. 
    Event Type: ${eventType}
    Guest Count: ${guestCount}
    User Description: ${description}
    
    Provide realistic estimated costs for a standard mid-range event.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                category: { type: Type.STRING },
                label: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                isEstimated: { type: Type.BOOLEAN }
              },
              required: ["id", "category", "label", "amount"]
            }
          },
          advice: { type: Type.STRING },
          totalEstimated: { type: Type.NUMBER }
        },
        required: ["suggestions", "advice", "totalEstimated"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim()) as AIAssistantResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Could not generate smart estimation. Please try again.");
  }
};
