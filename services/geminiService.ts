import { GoogleGenAI } from "@google/genai";
import { Sale, Product } from "../types";

// Note: In a real PWA, the API Key should be handled via a secure proxy or strict CORS policies if Client-side.
// We assume process.env.API_KEY is available as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'YOUR_API_KEY' });

export const getSalesInsights = async (sales: Sale[], products: Product[], query: string): Promise<string> => {
  try {
    const salesSummary = sales.map(s => ({
        total: s.totalAmount,
        items: s.items.length,
        date: new Date(s.timestamp).toLocaleDateString(),
        method: s.paymentMethod
    }));

    const stockSummary = products.map(p => ({
        name: p.name,
        stock: p.stock,
        category: p.category
    })).filter(p => p.stock < 10); // Only send low stock info to save tokens

    const prompt = `
      You are an expert retail business analyst for "Double Sam Supermarket".
      
      Context Data:
      - Recent Sales (Last 50): ${JSON.stringify(salesSummary.slice(-50))}
      - Low Stock Alerts: ${JSON.stringify(stockSummary)}
      
      User Question: "${query}"
      
      Provide a concise, actionable, and professional answer. If the data is insufficient, give general best practice advice.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "I couldn't generate an insight at this moment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to connect to AI Assistant. Please check your internet connection or API key.";
  }
};