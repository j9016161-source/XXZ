import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY environment variable");
}

export const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use a model optimized for vision and speed
export const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash", // Using 1.5 Flash until 3.0 is publicly stable/available in SDK logic triggers
    generationConfig: {
        responseMimeType: "application/json"
    }
});
