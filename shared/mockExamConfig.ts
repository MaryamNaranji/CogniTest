export interface MockExamSection {
  name: string;
  questionCount: number;
  timeMinutes: number;
  breakAfter?: number;
}

export interface MockExamConfig {
  testSlug: string;
  testName: string;
  sections: MockExamSection[];
  totalQuestions: number;
  totalTimeMinutes: number;
  scoringDescription: string;
}

export const mockExamConfigs: Record<string, MockExamConfig> = {
  sat: {
    testSlug: "sat",
    testName: "SAT",
    sections: [
      { name: "Reading & Writing", questionCount: 54, timeMinutes: 64, breakAfter: 10 },
      { name: "Math", questionCount: 44, timeMinutes: 70 },
    ],
    totalQuestions: 98,
    totalTimeMinutes: 134,
    scoringDescription: "Scored 400–1600 (200–800 per section)",
  },
  act: {
    testSlug: "act",
    testName: "ACT",
    sections: [
      { name: "English", questionCount: 75, timeMinutes: 45, breakAfter: 10 },
      { name: "Mathematics", questionCount: 60, timeMinutes: 60, breakAfter: 10 },
      { name: "Reading", questionCount: 40, timeMinutes: 35, breakAfter: 10 },
      { name: "Science", questionCount: 40, timeMinutes: 35 },
    ],
    totalQuestions: 215,
    totalTimeMinutes: 175,
    scoringDescription: "Scored 1–36 (composite average of section scores)",
  },
  gre: {
    testSlug: "gre",
    testName: "GRE",
    sections: [
      { name: "Analytical Writing", questionCount: 2, timeMinutes: 30, breakAfter: 10 },
      { name: "Verbal Reasoning", questionCount: 27, timeMinutes: 41, breakAfter: 1 },
      { name: "Quantitative Reasoning", questionCount: 27, timeMinutes: 47 },
    ],
    totalQuestions: 56,
    totalTimeMinutes: 118,
    scoringDescription: "Verbal & Quant: 130–170 each; Analytical Writing: 0–6",
  },
  mcat: {
    testSlug: "mcat",
    testName: "MCAT",
    sections: [
      { name: "Chemical & Physical Foundations", questionCount: 59, timeMinutes: 95, breakAfter: 10 },
      { name: "Critical Analysis & Reasoning", questionCount: 53, timeMinutes: 90, breakAfter: 30 },
      { name: "Biological & Biochemical Foundations", questionCount: 59, timeMinutes: 95, breakAfter: 10 },
      { name: "Psychological & Social Foundations", questionCount: 59, timeMinutes: 95 },
    ],
    totalQuestions: 230,
    totalTimeMinutes: 375,
    scoringDescription: "Scored 472–528 (118–132 per section)",
  },
  toefl: {
    testSlug: "toefl",
    testName: "TOEFL iBT",
    sections: [
      { name: "Reading", questionCount: 20, timeMinutes: 35, breakAfter: 0 },
      { name: "Listening", questionCount: 28, timeMinutes: 36, breakAfter: 10 },
      { name: "Speaking", questionCount: 4, timeMinutes: 16, breakAfter: 0 },
      { name: "Writing", questionCount: 2, timeMinutes: 29 },
    ],
    totalQuestions: 54,
    totalTimeMinutes: 116,
    scoringDescription: "Scored 0–120 (0–30 per section)",
  },
};

export function getMockExamConfig(testSlug: string): MockExamConfig | null {
  return mockExamConfigs[testSlug] || null;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
