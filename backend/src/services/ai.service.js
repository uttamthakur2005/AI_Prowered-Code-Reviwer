const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GEMINI_KEY,
    httpOptions: { timeout: 20000 },
});
const models = [...new Set([
    process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    'gemini-3.7-flash',
    'gemini-3.6-flash',
])];
const systemInstruction = 'You are a Code Reviewer. Review the provided code snippet for issues, improvements, and best practices. Be constructive and organize your feedback clearly.';
const retryableStatuses = new Set([429, 500, 502, 503, 504]);

const delay = (milliseconds) => new Promise(resolve => setTimeout(resolve, milliseconds));

async function generateContent(prompt) {
    let lastError;

    for (const [modelIndex, model] of models.entries()) {
        const attempts = modelIndex === 0 ? 2 : 1;
        for (let attempt = 0; attempt < attempts; attempt++) {
            try {
                const result = await ai.models.generateContent({
                    model,
                    contents: prompt,
                    config: { systemInstruction },
                });
                return result.text;
            } catch (error) {
                lastError = error;
                const status = error.status;

                if (status === 404) break;
                if (!retryableStatuses.has(status)) throw error;
                if (attempt < attempts - 1) await delay(500);
            }
        }
    }

    throw lastError;
}

module.exports = generateContent
