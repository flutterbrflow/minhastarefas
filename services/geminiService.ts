import { GoogleGenAI, Type } from "@google/genai";
import { AiSuggestion } from "../types";

const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateTaskSuggestions = async (goal: string): Promise<AiSuggestion[]> => {
  if (!apiKey) {
    console.warn("API Key is missing. Returning mock data.");
    return [
      { title: "Definir orçamento total", description: "Calcular custos de transporte, hospedagem e alimentação." },
      { title: "Pesquisar destinos", description: "Listar 3 opções de lugares compatíveis com o orçamento e clima." },
      { title: "Reservar acomodação", description: "Verificar disponibilidade em hotéis ou Airbnb para as datas." },
      { title: "Criar roteiro", description: "Planejar as atividades principais para cada dia de viagem." }
    ];
  }

  try {
    const model = "gemini-3-flash-preview"; 
    const prompt = `Break down the following goal into a list of 4-6 actionable tasks in Portuguese. Goal: "${goal}". 
    For each task, provide a 'title' (short) and a 'description' (brief details).
    Return ONLY a raw JSON array of objects.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (text) {
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      try {
        return JSON.parse(cleanedText) as AiSuggestion[];
      } catch (e) {
        console.error("JSON Parse error:", e);
        return [];
      }
    }
    return [];

  } catch (error) {
    console.error("Error generating suggestions:", error);
    return [];
  }
};