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

console.log(`Found API Key: ${apiKey.substring(0, 10)}... (using @google/generative-ai)`);

const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName: string) {
    console.log(`\nTesting model: ${modelName}...`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, this is a test.");
        const response = await result.response;
        console.log(`SUCCESS with ${modelName}!`);
        console.log("Response:", response.text());
        return true;
    } catch (error: any) {
        console.error(`FAILED with ${modelName}.`);
        console.error("Error Message:", error.message);
        return false;
    }
}

async function runTests() {
    const models = ['gemini-1.5-flash'];

    for (const model of models) {
        const success = await testModel(model);
        if (success) {
            console.log(`\nRecommended Action: Update service to use '${model}' with @google/generative-ai`);
            break;
        }
    }
}

runTests();
