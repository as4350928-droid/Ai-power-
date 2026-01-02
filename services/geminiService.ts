
import { GoogleGenAI } from "@google/genai";

export const editImageWithGemini = async (
  base64Image: string,
  prompt: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `You are a high-end image editor for RD Office Royale. Edit this image based on the command: "${prompt}". Return only the edited image.`,
          },
        ],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
        throw new Error("No image data returned from RD HQ.");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("Could not extract image from response.");
  } catch (error) {
    console.error("RD Office Sync Error:", error);
    throw error;
  }
};
