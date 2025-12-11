import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCreativeIdea = async (
  currentPrompt: string, 
  history: { role: string; parts: { text: string }[] }[] = []
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Construct a simple chat format or just use generateContent for single turn if history is empty
    // For this app, let's treat it as a fresh generation or a simple continuation.
    
    const systemInstruction = `You are a creative Lego Master Builder assistant. 
    Your goal is to inspire the user with fun, quirky, or architectural building ideas.
    
    The user has access to the following brick sizes (width x depth): 
    - 1x1, 1x2, 1x3, 1x4, 1x6, 1x8
    - 2x2, 2x3, 2x4, 2x6, 2x8
    - 4x4
    
    Keep your responses concise (under 100 words) and encouraging. 
    If the user asks for a challenge, give them a specific theme, color constraint, or object to build using these available parts.
    Do not provide XML or code, just natural language text.`;

    const contents = [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: 'user', parts: [{ text: currentPrompt }] }
    ];

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.8, // Slightly higher for creativity
      },
    });

    return response.text || "I'm having trouble thinking of an idea right now. Try placing some red bricks!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't connect to the creative matrix (API Error).";
  }
};

export const generateBuildingChallenge = async (): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = "Give me a fun, short, creative, single-sentence challenge for a user building with virtual LEGO bricks. Examples: 'Build a dinosaur', 'Create a futuristic tower', 'Make a pizza'. The challenge should be specific but open-ended. Do not include quotes.";
    
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 1.0, // High creativity for variety
      },
    });

    return response.text || "Build a massive castle!";
  } catch (error) {
    console.error("Challenge Gen Error", error);
    return "Build something that makes you happy!";
  }
};
