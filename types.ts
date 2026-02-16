
export type Role = 'user' | 'assistant';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  feedback?: Feedback;
}

export enum ErrorType {
  TOO_LONG = 'too_long',
  INACCURATE = 'inaccurate',
  UNCLEAR = 'unclear',
  IRRELEVANT = 'irrelevant',
  NONE = 'none'
}

export interface Feedback {
  helpful: boolean;
  errorType: ErrorType;
}

export interface Metrics {
  positiveCount: number;
  negativeCount: number;
  errors: {
    [key in ErrorType]: number;
  };
  totalInteractions: number;
}

export interface AdaptiveConfig {
  concisenessWeight: number; // For TOO_LONG
  reasoningWeight: number;    // For INACCURATE
  clarityWeight: number;      // For UNCLEAR
  focusWeight: number;        // For IRRELEVANT
}
