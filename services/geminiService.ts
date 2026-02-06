
import { GoogleGenAI, Type } from "@google/genai";
import { Property, SearchFilters } from "../types";

// Always use named parameter for apiKey and use process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini to parse natural language search queries into structured filters
 */
export async function parseNaturalLanguageSearch(query: string): Promise<Partial<SearchFilters>> {
  if (!query) return {};

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Parse this real estate search query into a JSON filter object: "${query}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            minPrice: { type: Type.NUMBER, description: "Minimum price mentioned" },
            maxPrice: { type: Type.NUMBER, description: "Maximum price mentioned" },
            beds: { type: Type.NUMBER, description: "Number of bedrooms requested" },
            baths: { type: Type.NUMBER, description: "Number of bathrooms requested" },
            homeType: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Types of homes requested (e.g., House, Condo)"
            }
          }
        }
      }
    });

    // Access the .text property directly (not a method)
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Failed to parse query with Gemini:", error);
    return {};
  }
}

/**
 * Get neighborhood insights using Google Search Grounding
 */
export async function getNeighborhoodInsights(neighborhood: string, city: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a detailed summary of the ${neighborhood} neighborhood in ${city}. Include market trends, local vibe, and proximity to schools/amenities. Keep it concise but helpful for home buyers.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    // Extract grounding source URLs as required
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Source',
      url: chunk.web?.uri
    })) || [];

    return {
      text: response.text,
      sources
    };
  } catch (error) {
    console.error("Failed to fetch neighborhood insights:", error);
    return { text: "Insights currently unavailable.", sources: [] };
  }
}

/**
 * General chat assistant for real estate questions
 */
export async function chatWithAssistant(query: string, propertiesContext?: Property[]) {
  try {
    const contextStr = propertiesContext 
      ? `Available properties: ${JSON.stringify(propertiesContext.map(p => ({ addr: p.address, pr: p.price, beds: p.beds })))}`
      : "No specific property context provided.";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a helpful Zillow-style AI Real Estate assistant. ${contextStr}\n\nUser Question: ${query}`,
      config: {
        systemInstruction: "Be professional, data-driven, and helpful. If asked about specific houses, refer to the provided context. If asked about general trends, use your knowledge base."
      }
    });

    // Access the .text property directly
    return response.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to my knowledge base right now. How else can I help you?";
  }
}
