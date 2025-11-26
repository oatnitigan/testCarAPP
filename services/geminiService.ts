import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData, ExpenseType, Vehicle, Expense } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeReceipt = async (base64Image: string): Promise<ReceiptData> => {
  try {
    const model = 'gemini-2.5-flash'; // Fast model for OCR tasks

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity, or detect from file
              data: base64Image
            }
          },
          {
            text: `Analyze this receipt image. Extract the total amount, the date (YYYY-MM-DD format), the vendor name, a list of key items purchased, and categorize it into one of these types: Fuel, EV Charging, Maintenance, Insurance, Tax, Other.
            
            Return JSON matching this schema:
            {
              "total": number,
              "date": "string",
              "vendor": "string",
              "items": ["string"],
              "type": "string"
            }`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            total: { type: Type.NUMBER },
            date: { type: Type.STRING },
            vendor: { type: Type.STRING },
            items: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            type: { type: Type.STRING, enum: Object.values(ExpenseType) }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ReceiptData;
    }
    throw new Error("No data returned from Gemini");

  } catch (error) {
    console.error("Error analyzing receipt:", error);
    throw error;
  }
};

export const chatWithCarAssistant = async (
  message: string, 
  history: { role: string, parts: { text: string }[] }[],
  vehicleContext: Vehicle,
  recentExpenses: Expense[]
) => {
  try {
    const model = 'gemini-3-pro-preview'; // Powerful model for reasoning

    const systemInstruction = `You are AutoMate, an expert automotive assistant. 
    The user owns a ${vehicleContext.year} ${vehicleContext.make} ${vehicleContext.model} (${vehicleContext.type}).
    Current mileage: ${vehicleContext.currentMileage} km.
    
    Recent expenses context:
    ${JSON.stringify(recentExpenses.slice(0, 5))}

    Your goal is to help with car maintenance advice, cost analysis, and troubleshooting.
    Be concise, helpful, and safety-conscious. If suggesting repairs, always recommend professional inspection for critical issues.`;

    const chat = ai.chats.create({
      model: model,
      history: history,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const result = await chat.sendMessage({ message: message });
    return result.text;

  } catch (error) {
    console.error("Chat error:", error);
    return "I'm having trouble connecting to my engine right now. Please try again later.";
  }
};
