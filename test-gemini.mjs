
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("API key not found. Check your .env file.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`Attempt ${attempt} of 3...`);

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: "Reply with: My AI assistant is working!"
      });

      console.log("\nGemini response:");
      console.log(response.text);
      return;
    } catch (error) {
      console.error("Request failed:", error.message);

      if (attempt === 3) {
        console.error(
          "\nAll attempts failed. Try again later or check model availability."
        );
        process.exitCode = 1;
        return;
      }

      const temporary =
        /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|500|INTERNAL/i
          .test(error.message);

      if (!temporary) {
        process.exitCode = 1;
        return;
      }

      const delay = attempt * 3000;
      console.log(`Retrying in ${delay / 1000} seconds...`);
      await sleep(delay);
    }
  }
}

main();
