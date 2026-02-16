
import { Metrics, ErrorType } from '../types';
import { ADAPTIVE_THRESHOLDS } from '../constants';

export const generateSystemInstruction = (metrics: Metrics): string => {
  let basePrompt = "You are a privacy-first AI assistant. You do not store personal data. Your goal is to be helpful, safe, and accurate. Be concise and use Markdown for formatting (bold, headers, and code blocks).";

  const { errors } = metrics;

  // Adaptive logic based on error counts
  if (errors[ErrorType.TOO_LONG] >= ADAPTIVE_THRESHOLDS.TOO_LONG) {
    basePrompt += "\n- Users have reported your answers are often too long. Be extremely concise and use bullet points where possible.";
  }

  if (errors[ErrorType.INACCURATE] >= ADAPTIVE_THRESHOLDS.INACCURATE) {
    basePrompt += "\n- Users have reported inaccuracies. For complex questions, think step-by-step and verify facts before responding.";
  }

  if (errors[ErrorType.UNCLEAR] >= ADAPTIVE_THRESHOLDS.UNCLEAR) {
    basePrompt += "\n- Users find your explanations unclear. Use simpler language, avoid jargon, and provide clear examples.";
  }

  if (errors[ErrorType.IRRELEVANT] >= ADAPTIVE_THRESHOLDS.IRRELEVANT) {
    basePrompt += "\n- Users reported irrelevant responses. Stay strictly focused on the user's question and avoid tangential information.";
  }

  return basePrompt;
};

export const updateMetrics = (prevMetrics: Metrics, helpful: boolean, errorType: ErrorType): Metrics => {
  const newMetrics = { ...prevMetrics };
  
  newMetrics.totalInteractions += 1;
  if (helpful) {
    newMetrics.positiveCount += 1;
  } else {
    newMetrics.negativeCount += 1;
    if (errorType !== ErrorType.NONE) {
      newMetrics.errors[errorType] += 1;
    }
  }

  // In a real app, we would write this to metrics.json on the server
  localStorage.setItem('anonymous_metrics', JSON.stringify(newMetrics));
  
  return newMetrics;
};

export const getStoredMetrics = (): Metrics => {
  const stored = localStorage.getItem('anonymous_metrics');
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    positiveCount: 0,
    negativeCount: 0,
    errors: {
      too_long: 0,
      inaccurate: 0,
      unclear: 0,
      irrelevant: 0,
      none: 0
    },
    totalInteractions: 0
  };
};
