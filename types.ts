
export enum RiskLevel {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export enum IssueType {
  POLICY_VIOLATION = 'Policy Violation',
  LEGAL_RISK = 'Legal Risk',
  AMBIGUITY = 'Ambiguity'
}

export interface FlaggedIssue {
  clause_text: string;
  risk_level: RiskLevel;
  issue_type: IssueType;
  explanation: string;
  policy_reference?: string;
  suggested_edit: string;
  source_location: string;
}

export interface IdentifiedClause {
  title: string;
  clause_text: string;
  meaning: string;
  category: string;
}

export interface ContractSummary {
  overview: string;
  key_parties: string[];
  effective_date?: string;
  termination_clause_summary: string;
  liability_summary: string;
}

export interface AnalysisResult {
  summary: ContractSummary;
  risks: FlaggedIssue[];
  important_clauses: IdentifiedClause[];
}

export type PIIType = 'NAME' | 'DATE' | 'AMOUNT' | 'ADDRESS' | 'EMAIL' | 'PHONE' | 'IP' | 'CUSTOM';

export interface PIIPlaceholder {
  original: string;
  mask: string;
  type: PIIType;
}

export interface CustomPIIPattern {
  id: string;
  label: string;
  pattern: string;
  active: boolean;
}

export interface PIISettings {
  enabledTypes: Record<PIIType, boolean>;
  customPatterns: CustomPIIPattern[];
}

export interface CalendarEvent {
  date: Date;
  title: string;
  type: 'HOLIDAY' | 'HEARING' | 'DEADLINE';
  description?: string;
  location?: string;
}

// --- NEW TYPES FOR CLIENT/LAWYER FEATURE ---

export type UserRole = 'client' | 'lawyer';

export interface LawyerProfile {
  id: string;
  name: string;
  specialty: string; // e.g., 'Corporate Law', 'Criminal Defense'
  experience: number; // years
  rating: number; // 0-5
  location: string;
  imageUrl?: string;
  availability: 'Available' | 'Busy';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
  isAttachment?: boolean;
  fileName?: string;
}

export interface CaseFile {
  id: string;
  fileName: string;
  uploadDate: Date;
  status: 'Analyzed' | 'Pending' | 'Closed';
  domain: string; // Derived from AI analysis
}
