import "dotenv/config";
import OpenAI from "openai";
export class OpenAIService {
    static client = new OpenAI({
        apiKey: process.env.OPENAI_SECRET_KEY,
    });
    // простой промпт для примера
    static analyzePerson(data) {
        return this.client.responses.create({
            instructions: "Тебе будет передан json с именем, описанием и возрастом человека. Проанализируй его и предоставь краткий отчет о его личности, и возможных интересах на основе ее.",
            model: "gpt-4.1-mini",
            input: JSON.stringify(data, null, 2),
        });
    }
}
