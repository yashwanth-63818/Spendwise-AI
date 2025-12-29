import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, TransactionType, FinancialInsight, Prediction, ExecutiveSummary } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseExpensePrompt = async (userInput: string): Promise<Partial<Transaction>[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract expense or income information from this text: "${userInput}". 
               Today's date is ${new Date().toISOString().split('T')[0]}. 
               Assign a logical category (e.g., Food, Transport, Rent, Salary, Entertainment, Health, Bike).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            date: { type: Type.STRING, description: "YYYY-MM-DD format" },
            category: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["EXPENSE", "INCOME"] }
          },
          required: ["description", "amount", "date", "category", "type"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const generateFutureSight = async (transactions: Transaction[]): Promise<Prediction[]> => {
  if (transactions.length < 5) return [];
  const ai = getAI();
  const summary = transactions.slice(0, 20).map(t => `${t.date}: ${t.category} ${t.amount}`).join('\n');

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a Predictive Financial Engine. Analyze these transactions and predict 3 recurring expenses for the NEXT month. Provide confidence scores:\n${summary}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            expectedAmount: { type: Type.NUMBER },
            confidence: { type: Type.NUMBER, description: "0 to 1" },
            reason: { type: Type.STRING }
          },
          required: ["category", "expectedAmount", "confidence", "reason"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const generateWealthStrategy = async (transactions: Transaction[]): Promise<FinancialInsight[]> => {
  if (transactions.length === 0) return [];
  
  const ai = getAI();
  const summary = transactions.map(t => `${t.date}: ${t.type} ${t.amount} for ${t.description} (${t.category})`).join('\n');
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a Senior Wealth Strategist. Perform "Anomaly Detection" and "Peer Benchmarking" on this data. Flag spikes and suggest re-allocations to an emergency fund:\n${summary}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            advice: { type: Type.STRING },
            severity: { type: Type.STRING, enum: ["low", "medium", "high"] },
            type: { type: Type.STRING, enum: ["prediction", "anomaly", "strategy"] }
          },
          required: ["title", "advice", "severity", "type"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};