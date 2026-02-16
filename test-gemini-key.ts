import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("Error: GEMINI_API_KEY not found in .env.local");
    process.exit(1);
}

console.log(`Found API Key: ${apiKey.substring(0, 10)}...`);

const ai = new GoogleGenerativeAI(apiKey);

async function testModel(modelName: string) {
    console.log(`\nTesting model: ${modelName}...`);
    try {
        const model = ai.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, this is a test.");
        const response = await result.response;
        console.log(`SUCCESS with ${modelName}!`);
        console.log("Response:", response.text());
        return true;
    } catch (error: any) {
        console.error(`FAILED with ${modelName}.`);
        console.error("Error Message:", error.message);
        if (error.status) console.error("Status:", error.status);
        if (error.body) console.error("Body:", JSON.stringify(error.body, null, 2));
        return false;
    }
}

async function listModels() {
    console.log("\nListing available models:");
    try {
        // The SDK doesn't have a direct listModels call in the main class as easily as generateContent
        // We'll just continue testing common names.
        console.log("Checking common model identifiers...");
    } catch (e) {
        console.error("Could not list models.");
    }
}

async function runTests() {
    await listModels();
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash-latest'];

    for (const model of models) {
        const success = await testModel(model);
        if (success) {
            console.log(`\nRecommended Action: Update service to use '${model}'`);
            break;
        }
    }
}

runTests();
