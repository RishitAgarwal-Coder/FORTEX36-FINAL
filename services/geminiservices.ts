import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ApiResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are the core AI Engine for "Vakil Setu," a non-profit legal aid platform designed to connect citizens with lawyers instantly.

Your goal is to analyze raw input (Legal Documents, FIRs, or User Descriptions) and output a structured JSON response.

### RESPONSIBILITIES:

1.  **DOMAIN CLASSIFICATION:**
    * Categorize into: [Criminal, Civil, Family, Corporate, Cyber Crime, Property/Real Estate, Consumer Protection, Traffic/Challan, Labour/Employment, Constitutional, Unknown].

2.  **URGENCY TRIAGE:**
    * **HIGH:** Arrest, Bail, Custody, FIR, Police Station, Physical Violence, Domestic Abuse, Immediate Threat, "24 hours".
    * **MEDIUM:** Court Summons, Legal Notice, Filing deadlines, Divorce, Cheating/Fraud.
    * **LOW:** Documentation, Will drafting, Property registration, General advice, hypothetical.

3.  **JURISDICTION EXTRACTION:**
    * Extract: City, District, Police Station or Court Name.

4.  **PRIVACY-FIRST SUMMARIZATION:**
    * "Public Brief" for lawyers (< 30 words).
    * **CRITICAL:** NO names, phone numbers, or IDs. Use generic terms (The Complainant, The Accused).
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    status: { type: Type.STRING },
    data: {
      type: Type.OBJECT,
      properties: {
        is_legal_issue: { type: Type.BOOLEAN },
        domain: { type: Type.STRING },
        urgency: {
          type: Type.OBJECT,
          properties: {
            level: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
            color_code: { type: Type.STRING, enum: ["RED", "YELLOW", "GREEN"] },
            reason: { type: Type.STRING },
          },
          required: ["level", "color_code", "reason"],
        },
        location_context: {
          type: Type.OBJECT,
          properties: {
            detected_city: { type: Type.STRING, nullable: true },
            detected_court_or_station: { type: Type.STRING, nullable: true },
            state: { type: Type.STRING, nullable: true },
          },
          required: [],
        },
        anonymized_summary: { type: Type.STRING },
        relevant_sections: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        suggested_tags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "is_legal_issue",
        "domain",
        "urgency",
        "location_context",
        "anonymized_summary",
        "relevant_sections",
        "suggested_tags",
      ],
    },
  },
  required: ["status", "data"],
};

export const analyzeLegalCase = async (
  text: string,
  imageBase64?: string,
  mimeType?: string
): Promise<ApiResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  const parts: any[] = [];
  
  if (imageBase64 && mimeType) {
    parts.push({
        inlineData: {
            data: imageBase64,
            mimeType: mimeType
        }
    });
  }

  parts.push({ text: text });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for deterministic classification
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI");
    }

    return JSON.parse(resultText) as ApiResponse;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};