
export const ADAPTIVE_THRESHOLDS = {
  TOO_LONG: 2,
  INACCURATE: 2,
  UNCLEAR: 2,
  IRRELEVANT: 2,
};

export const INITIAL_METRICS = {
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
