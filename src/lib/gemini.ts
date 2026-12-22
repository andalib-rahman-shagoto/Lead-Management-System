
import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
});

export type LeadAnalysis = {
  classification: "Hot" | "Warm" | "Cold";
  summary: string;
  recommendedAction: string;
};

export async function analyzeLead(lead: {
  name: string;
  email: string;
  company?: string | null;
  message?: string | null;
}): Promise<LeadAnalysis> {
  const prompt = `
You are an AI sales assistant.

Analyze the following lead and return a JSON object.

Lead information:
Name: ${lead.name}
Email: ${lead.email}
Company: ${lead.company || "Not provided"}
Message: ${lead.message || "No message provided"}

Classify the lead as:
- Hot: Strong buying intent or immediate interest.
- Warm: Some interest but needs further discussion.
- Cold: Little or no clear buying intent.

Return exactly this JSON structure:
{
  "classification": "Hot, Warm, or Cold",
  "summary": "A brief summary of the lead",
  "recommendedAction": "A practical next step for the sales team"
}

Do not include Markdown or code fences.
`;

  const response = await ai.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          classification: {
            type: "STRING",
            enum: ["Hot", "Warm", "Cold"],
          },
          summary: {
            type: "STRING",
          },
          recommendedAction: {
            type: "STRING",
          },
        },
        required: ["classification", "summary", "recommendedAction"],
      },
    },
  });

  const result = JSON.parse(response.text || "{}");

  if (
    !["Hot", "Warm", "Cold"].includes(result.classification) ||
    typeof result.summary !== "string" ||
    typeof result.recommendedAction !== "string"
  ) {
    throw new Error("Gemini returned an invalid analysis");
  }

  return result as LeadAnalysis;
}
