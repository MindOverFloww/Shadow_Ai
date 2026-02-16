import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateSystemInstruction } from "./adaptiveEngine";
import { Metrics } from "../types";

export const fetchAIResponse = async (prompt: string, metrics: Metrics): Promise<string> => {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || process.env.API_KEY || '');

    const systemInstruction = generateSystemInstruction(metrics);

    try {
        // For gemini-pro, system instructions are often passed as the first part of the prompt or context
        // because the v1beta API support for systemInstruction in config might vary by model/SDK version.
        // However, google-generative-ai recent versions support systemInstruction in getGenerativeModel.
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: systemInstruction
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text() || "I'm sorry, I couldn't generate a response.";
    } catch (error: any) {
        console.error("Gemini API Error Details:", {
            message: error.message,
            name: error.name,
            stack: error.stack
        });
        return `Error: ${error.message || "Unknown error contacting AI service"}`;
    }
};
