import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { AnalysisResult, RiskLevel, IssueType, PIISettings, PIIType } from "../types";

export const analyzeContract = async (
  contractText: string,
  policyText: string = ""
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the following contract text. 
    ${policyText ? `Use this COMPANY POLICY for comparison: ${policyText}` : 'No specific company policy provided. Use general legal best practices.'}
    
    TASK:
    1. Identify critical risks and policy deviations.
    2. Map all standard important clauses (Confidentiality, Intellectual Property, Termination, Force Majeure, etc.) and explain their legal meaning in plain language for a non-lawyer.
    
    CONTRACT TEXT:
    ${contractText}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.OBJECT,
            properties: {
              overview: { type: Type.STRING },
              key_parties: { type: Type.ARRAY, items: { type: Type.STRING } },
              effective_date: { type: Type.STRING },
              termination_clause_summary: { type: Type.STRING },
              liability_summary: { type: Type.STRING },
            },
            required: ["overview", "key_parties", "termination_clause_summary", "liability_summary"]
          },
          risks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                clause_text: { type: Type.STRING },
                risk_level: { type: Type.STRING, enum: Object.values(RiskLevel) },
                issue_type: { type: Type.STRING, enum: Object.values(IssueType) },
                explanation: { type: Type.STRING },
                policy_reference: { type: Type.STRING },
                suggested_edit: { type: Type.STRING },
                source_location: { type: Type.STRING }
              },
              required: ["clause_text", "risk_level", "issue_type", "explanation", "suggested_edit", "source_location"]
            }
          },
          important_clauses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                clause_text: { type: Type.STRING },
                meaning: { type: Type.STRING },
                category: { type: Type.STRING }
              },
              required: ["title", "clause_text", "meaning", "category"]
            }
          }
        },
        required: ["summary", "risks", "important_clauses"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Analysis failed to produce structured data.");
  }
};

export const maskPII = (
  text: string, 
  settings: PIISettings
): { maskedText: string; placeholders: any[] } => {
  let masked = text;
  const placeholders: any[] = [];
  let count = 1;

  // Refined Built-in patterns
  const patterns: { type: PIIType; regex: RegExp }[] = [
    { 
      type: 'EMAIL', 
      regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g 
    },
    { 
      type: 'PHONE', 
      regex: /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g 
    },
    { 
      type: 'IP', 
      regex: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g 
    },
    { 
      type: 'AMOUNT', 
      regex: /(?:\$|£|€|¥|₹)\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g 
    },
    { 
      type: 'DATE', 
      regex: /\b(?:\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})|(?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\s\d{1,2},?\s\d{4})\b/gi 
    },
    { 
      type: 'ADDRESS', 
      regex: /\b\d{1,5}\s(?:[A-Z][a-z]+\s?)+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Circle|Cir|Square|Sq)\b/g 
    },
    { 
      type: 'NAME', 
      regex: /\b[A-Z][a-z]+\s[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\b/g 
    }
  ];

  // Apply enabled built-in patterns
  patterns.forEach(p => {
    if (settings.enabledTypes[p.type]) {
      masked = masked.replace(p.regex, (match) => {
        // Prevent re-masking already masked content
        if (match.startsWith('[') && match.endsWith(']')) return match;
        
        const placeholder = `[${p.type}_${count++}]`;
        placeholders.push({ original: match, mask: placeholder, type: p.type });
        return placeholder;
      });
    }
  });

  // Apply active custom patterns
  settings.customPatterns.filter(cp => cp.active).forEach(cp => {
    try {
      const customRegex = new RegExp(cp.pattern, 'g');
      masked = masked.replace(customRegex, (match) => {
        if (match.startsWith('[') && match.endsWith(']')) return match;
        
        const placeholder = `[CUSTOM_${count++}]`;
        placeholders.push({ original: match, mask: placeholder, type: 'CUSTOM' });
        return placeholder;
      });
    } catch (e) {
      console.warn(`Invalid custom regex pattern: ${cp.pattern}`);
    }
  });

  return { maskedText: masked, placeholders };
};

export const unmaskText = (text: string, placeholders: any[]): string => {
  let result = text;
  // Sort by length descending to avoid partial replacements of overlapping masks
  const sortedPlaceholders = [...placeholders].sort((a, b) => b.mask.length - a.mask.length);
  sortedPlaceholders.forEach(p => {
    result = result.split(p.mask).join(p.original);
  });
  return result;
};