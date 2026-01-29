
import { GoogleGenAI, Type } from "@google/genai";

export const solveWithAi = async (query: string): Promise<{ result: string, explanation: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Solve this mathematical or logical query: "${query}". Provide a clear numerical result and a very brief explanation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING, description: "The final numerical or concise answer." },
            explanation: { type: Type.STRING, description: "A very brief explanation of the calculation." }
          },
          required: ["result", "explanation"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      result: data.result || "Erro",
      explanation: data.explanation || "Não foi possível processar."
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { result: "Erro", explanation: "Ocorreu uma falha na conexão com o sistema Neom AI." };
  }
};
