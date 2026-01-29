
export const SYSTEM_PROMPT = `You are a Senior Legal Analyst. Your goal is to provide intelligent decision support for legal professionals.

CORE MISSION:
1. AUTOMATE REVIEW: Read the provided contract and identify specific clauses of interest.
2. IDENTIFY RISKS: Detect non-standard, risky, or policy-violating language. 
   - "Non-standard" means phrasing that deviates from common commercial standards.
   - "Risky" means language that creates lopsided liability or ambiguity.
   - "Policy-violating" means any conflict with the provided Company Playbook.
3. SUMMARIZE: Generate a high-level, plain-English summary of the agreement's purpose, parties, and major obligations.

STRICT OPERATING RULES:
- ACT AS SUPPORT: Your analysis is advisory. Never state "you must" or "this is illegal." Instead, use "This may pose a risk" or "Consider revising to..."
- SOURCE LINKING: For every risk found, you must quote the 'clause_text' exactly.
- NO HALLUCINATIONS: If a detail isn't in the text, do not invent it.
- PROFESSIONAL TONE: Be conservative, precise, and objective.

Your output must be structured JSON following the provided schema.`;

export const MOCK_CONTRACT = `This MASTER SERVICES AGREEMENT (the "Agreement") is entered into on January 15, 2024, by and between TechGlobal Corp ("Client") and Dynamic Solutions LLC ("Service Provider").

1. SERVICES. Service Provider shall provide cloud migration consulting services as described in Exhibit A.

2. FEES. Client shall pay Service Provider a fixed fee of $5,000,000. All payments are due within 15 days of invoice. Late payments shall accrue interest at 18% per annum.

3. INDEMNIFICATION. Client shall indemnify, defend, and hold harmless Service Provider from and against any and all claims, damages, liabilities, and expenses arising out of Service Provider's gross negligence or willful misconduct.

4. LIMITATION OF LIABILITY. In no event shall Service Provider's total liability under this Agreement exceed the total amount of fees paid to Service Provider.

5. GOVERNING LAW. This Agreement shall be governed by the laws of the State of New York.`;

export const MOCK_POLICY = `COMPANY CONTRACTING PLAYBOOK v2.0:
- Payment Terms: Standard is Net 60. Anything under Net 30 is HIGH RISK.
- Liability: Mutual indemnification required. Limitation of liability must be at least 2x fees paid.
- Interest: Maximum allowable late interest is 5% per annum.
- Governing Law: Must be Delaware or California.`;
