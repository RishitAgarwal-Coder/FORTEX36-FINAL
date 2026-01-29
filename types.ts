export interface UrgencyLevel {
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  color_code: 'RED' | 'YELLOW' | 'GREEN';
  reason: string;
}

export interface LocationContext {
  detected_city: string | null;
  detected_court_or_station: string | null;
  state: string | null;
}

export interface AnalysisData {
  id?: string; // Added optional id property
  is_legal_issue: boolean;
  domain: string;
  urgency: UrgencyLevel;
  location_context: LocationContext;
  anonymized_summary: string;
  relevant_sections: string[];
  suggested_tags: string[];
}

export interface ApiResponse {
  status: string;
  data: AnalysisData;
}

export interface Lawyer {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  location: string;
  rating: number;
  imageUrl: string;
  available: boolean;
}

export type UserRole = 'client' | 'lawyer';

export interface User {
  name: string;
  role: UserRole;
  email: string;
  specialization?: string; // Optional for lawyers
  experience?: number; // Optional for lawyers
}

export interface ChatMessage {
  sender: UserRole;
  text: string;
  timestamp: Date;
}

export type CaseOutcomeStatus = 'Resolved' | 'Ongoing' | 'Dismissed' | 'Closed';

export interface PastCase {
  id: string;
  lawyerName: string;
  data: AnalysisData;
  outcome: {
    status: CaseOutcomeStatus;
    details: string;
    color_code: 'GREEN' | 'BLUE' | 'RED' | 'GRAY';
  };
  connectedDate: string;
}