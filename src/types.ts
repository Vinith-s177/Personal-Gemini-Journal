export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous?: boolean;
}

export type SentimentType =
  | "Empowered"
  | "Reflective"
  | "Grateful"
  | "Anxious"
  | "Determined"
  | "Creative"
  | "Overwhelmed"
  | "Optimistic"
  | "Balanced";

export type JournalCategory =
  | "Brainstorming"
  | "Personal Reflection"
  | "Strategic Planning"
  | "Gratitude & Wins"
  | "Problem Solving"
  | "Daily Log";

export interface AISynthesis {
  summaryText: string;
  sentiment: SentimentType;
  moodScore: number; // 1 - 10
  keyDecisions: string[];
  actionItems: string[];
  cognitiveReframes: string[];
  tags: string[];
  category: JournalCategory;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string; // Plaintext or decrypted content in local memory
  isEncrypted?: boolean;
  encryptedData?: string; // Base64 ciphertext if encrypted
  iv?: string; // Base64 IV
  salt?: string; // Base64 salt for PBKDF2
  summary?: string;
  sentiment?: SentimentType;
  moodScore?: number;
  tags?: string[];
  actionItems?: string[];
  cognitiveReframes?: string[];
  keyDecisions?: string[];
  category?: JournalCategory;
  wordCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  isSanitized?: boolean;
  flags?: string[];
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  type: "AUTH_VERIFY" | "PROMPT_INSPECTION" | "SECRET_AUDIT" | "DATA_ISOLATION_CHECK" | "INJECTION_BLOCKED";
  status: "SUCCESS" | "WARNING" | "BLOCKED";
  message: string;
  details?: Record<string, any>;
}

export interface SecurityStatusReport {
  secrets: {
    geminiKeyConfigured: boolean;
    secretManagerProvider: string;
    keyMasked: string;
    clientExposed: boolean;
  };
  database: {
    provider: string;
    isolationModel: string;
    crossUserAccessBlocked: boolean;
    securityRulesDeployed: boolean;
  };
  threatDefense: {
    promptInjectionShield: string;
    zeroKnowledgeCrypto: string;
    piiRedaction: string;
  };
  recentLogs: SecurityAuditLog[];
}
