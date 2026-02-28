import OpenAI from "openai";
import { db } from "./db";
import { questions } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const trapTypes = [
  "misread", "arithmetic_slip", "wrong_assumption", "trap_selection",
  "conceptual_gap", "time_pressure", "careless_error", "overthinking"
];

const difficulties = ["easy", "medium", "hard"];

interface TestSectionConfig {
  topics: string[];
  questionStyle: string;
  realTestQuestionCount: number;
  timePerQuestion: number;
}

const testConfigs: Record<string, Record<string, TestSectionConfig>> = {
  sat: {
    "Reading & Writing": {
      topics: [
        "Craft and Structure", "Information and Ideas", "Standard English Conventions",
        "Expression of Ideas", "Command of Evidence (Textual)", "Command of Evidence (Quantitative)",
        "Words in Context", "Text Structure and Purpose", "Cross-Text Connections",
        "Central Ideas and Details", "Inferences", "Rhetorical Synthesis", "Transitions",
        "Boundaries", "Form Structure and Sense"
      ],
      questionStyle: "The Digital SAT Reading and Writing section presents short passages (25-150 words) each followed by a single question. Passages come from literature, history/social studies, humanities, and science. Questions test reading comprehension, vocabulary in context, evidence evaluation, rhetoric, and grammar/usage. Each question has exactly 4 answer choices.",
      realTestQuestionCount: 54,
      timePerQuestion: 75,
    },
    "Math": {
      topics: [
        "Algebra (linear equations, inequalities, systems)", "Advanced Math (quadratics, polynomials, exponentials, radicals)",
        "Problem-Solving and Data Analysis (ratios, percentages, statistics, probability)",
        "Geometry and Trigonometry (area, volume, angles, triangles, circles, trig ratios)",
        "Word Problems with real-world context", "Data interpretation from tables and graphs",
        "Nonlinear functions and their graphs", "Complex equations and expressions"
      ],
      questionStyle: "The Digital SAT Math section includes both multiple-choice questions with 4 answer choices and student-produced response (grid-in) questions. For this platform, present all as multiple choice with 4 options. Questions should involve actual computations, equations, graphs, and data tables. Include the mathematical notation in the question text.",
      realTestQuestionCount: 44,
      timePerQuestion: 95,
    },
  },
  act: {
    "English": {
      topics: [
        "Production of Writing (topic development, organization, unity, cohesion)",
        "Knowledge of Language (word choice, style, tone, conciseness, redundancy)",
        "Conventions of Standard English (sentence structure, punctuation, usage, grammar)",
        "Subject-verb agreement", "Pronoun-antecedent agreement", "Verb tense consistency",
        "Comma usage", "Apostrophes", "Semicolons and colons", "Modifier placement",
        "Parallel structure", "Sentence fragments and run-ons"
      ],
      questionStyle: "ACT English questions are passage-based. Present a short passage excerpt (2-4 sentences) with an underlined portion, then ask which option best replaces it. Questions test grammar, rhetorical skills, and writing strategy. Always provide exactly 4 options where option A/first option is often 'NO CHANGE'.",
      realTestQuestionCount: 75,
      timePerQuestion: 36,
    },
    "Mathematics": {
      topics: [
        "Pre-Algebra (fractions, decimals, percentages, ratios, proportions)",
        "Elementary Algebra (variables, substitution, linear equations)",
        "Intermediate Algebra (quadratics, systems, inequalities, functions, matrices, logarithms)",
        "Coordinate Geometry (graphing, slope, distance, midpoint, conic sections)",
        "Plane Geometry (angles, triangles, circles, quadrilaterals, area, perimeter, volume)",
        "Trigonometry (sin, cos, tan, identities, unit circle, radians, law of sines/cosines)"
      ],
      questionStyle: "ACT Math questions are standalone (not passage-based). Each presents a specific math problem with 5 answer choices (A through E). However, for this platform use 4 choices. Questions increase in difficulty from start to end. Include actual numbers, equations, and calculations.",
      realTestQuestionCount: 60,
      timePerQuestion: 60,
    },
    "Reading": {
      topics: [
        "Key Ideas and Details (main idea, supporting details, summarization)",
        "Craft and Structure (word meaning, text structure, author's purpose and perspective)",
        "Integration of Knowledge (arguments, comparing texts, drawing conclusions)",
        "Prose Fiction/Literary Narrative analysis", "Social Science passage comprehension",
        "Humanities passage analysis", "Natural Science passage comprehension"
      ],
      questionStyle: "ACT Reading presents passages of ~750 words from prose fiction, social science, humanities, and natural science. For this platform, include a condensed passage excerpt (100-200 words) followed by the question. Questions test comprehension, inference, author's purpose, and vocabulary in context. 4 answer choices each.",
      realTestQuestionCount: 40,
      timePerQuestion: 52,
    },
    "Science": {
      topics: [
        "Data Representation (reading tables, graphs, scatter plots, interpreting trends)",
        "Research Summaries (understanding experiments, variables, controls, conclusions)",
        "Conflicting Viewpoints (comparing scientific hypotheses, evaluating arguments)",
        "Biology concepts", "Chemistry concepts", "Physics concepts",
        "Earth/Space Science concepts", "Scientific methodology and reasoning"
      ],
      questionStyle: "ACT Science presents data (tables, graphs, experiment descriptions) followed by questions. Include a brief data description or experiment summary, then ask questions about interpreting the data, drawing conclusions, or evaluating hypotheses. 4 answer choices each.",
      realTestQuestionCount: 40,
      timePerQuestion: 52,
    },
  },
  gre: {
    "Verbal Reasoning": {
      topics: [
        "Text Completion (single, double, and triple blank)",
        "Sentence Equivalence (select two answer choices that create equivalent sentences)",
        "Reading Comprehension (short and long passages)",
        "Critical Reasoning (strengthen, weaken, assumption, inference)",
        "Vocabulary in context", "Author's tone and attitude",
        "Logical structure of arguments", "Paragraph organization"
      ],
      questionStyle: "GRE Verbal questions include: (1) Text Completion with blanks in sentences requiring vocabulary knowledge, (2) Sentence Equivalence requiring two synonymous completions, (3) Reading Comprehension with academic passages. Use sophisticated academic vocabulary. For this platform, present all as 4-choice multiple choice. Include challenging vocabulary and nuanced arguments.",
      realTestQuestionCount: 27,
      timePerQuestion: 90,
    },
    "Quantitative Reasoning": {
      topics: [
        "Arithmetic (properties of integers, fractions, decimals, percents, exponents, roots)",
        "Algebra (equations, inequalities, functions, word problems)",
        "Geometry (lines, angles, triangles, circles, quadrilaterals, 3D figures, coordinate geometry)",
        "Data Analysis (statistics, probability, distributions, data interpretation)",
        "Quantitative Comparison (compare two quantities)", "Number theory",
        "Combinatorics and counting", "Sequences and series"
      ],
      questionStyle: "GRE Quantitative questions include: (1) Quantitative Comparison (Quantity A vs Quantity B), (2) Multiple choice, (3) Numeric Entry (present as multiple choice for this platform). Questions are at a higher level than SAT and may involve abstract reasoning. Include actual calculations and mathematical reasoning.",
      realTestQuestionCount: 27,
      timePerQuestion: 105,
    },
    "Analytical Writing": {
      topics: [
        "Analyze an Issue (present and defend a position on a general topic)",
        "Analyze an Argument (evaluate a given argument's logical soundness)",
        "Critical thinking and reasoning", "Evidence evaluation",
        "Logical fallacy identification", "Thesis development"
      ],
      questionStyle: "GRE Analytical Writing tasks are essay-based. For this platform, present questions about analyzing arguments and issues as multiple choice. Show a short argument or issue statement, then ask about logical flaws, assumptions, evidence evaluation, or best thesis statements. 4 answer choices.",
      realTestQuestionCount: 2,
      timePerQuestion: 120,
    },
  },
  mcat: {
    "Chemical & Physical Foundations": {
      topics: [
        "General Chemistry (atomic structure, bonding, stoichiometry, solutions, acids/bases, thermochemistry, electrochemistry, kinetics, equilibrium)",
        "Organic Chemistry (structure, reactions, mechanisms, functional groups, stereochemistry, spectroscopy)",
        "Physics (mechanics, fluids, electrostatics, circuits, magnetism, waves, optics, thermodynamics)",
        "Biochemistry (amino acids, protein structure, enzymes, metabolism basics)"
      ],
      questionStyle: "MCAT Chem/Phys questions are passage-based. Present a short scientific passage (3-5 sentences describing an experiment or phenomenon), then ask a question requiring knowledge of chemistry, physics, or biochemistry. Questions test both content knowledge and scientific reasoning. Include numerical calculations where appropriate. 4 answer choices.",
      realTestQuestionCount: 59,
      timePerQuestion: 95,
    },
    "Critical Analysis & Reasoning": {
      topics: [
        "Humanities (philosophy, ethics, art, literature, music, cultural studies, religion, history of ideas)",
        "Social Sciences (anthropology, archaeology, economics, political science, psychology, sociology, linguistics)",
        "Comprehension and inference", "Argument evaluation",
        "Rhetorical analysis", "Author's reasoning and assumptions",
        "Application of passage ideas to new scenarios"
      ],
      questionStyle: "MCAT CARS questions are passage-based with dense academic text from humanities and social sciences. Present a substantial passage excerpt (150-250 words), then ask questions about the author's main argument, assumptions, implications, and logical structure. These do NOT test science knowledge. 4 answer choices.",
      realTestQuestionCount: 53,
      timePerQuestion: 102,
    },
    "Biological & Biochemical Foundations": {
      topics: [
        "Biochemistry (enzyme kinetics, metabolism, biosignaling, molecular biology, DNA/RNA, protein synthesis)",
        "Biology (cell biology, genetics, evolution, organ systems, physiology, microbiology, immunology)",
        "General Chemistry (as applied to biological systems)",
        "Organic Chemistry (biological molecules, amino acids, lipids, carbohydrates)"
      ],
      questionStyle: "MCAT Bio/Biochem questions are passage-based. Present a short scientific passage about a biological experiment or phenomenon, then ask questions requiring knowledge of biology, biochemistry, and related chemistry. Include experimental data interpretation. 4 answer choices.",
      realTestQuestionCount: 59,
      timePerQuestion: 95,
    },
    "Psychological & Social Foundations": {
      topics: [
        "Psychology (sensation/perception, learning/memory, cognition, consciousness, motivation/emotion, development, personality, psychological disorders)",
        "Sociology (social structure, demographics, social stratification, social institutions, culture, socialization)",
        "Biology (behavioral neuroscience, nervous system, endocrine system, genetics of behavior)",
        "Research methods and statistics in behavioral science"
      ],
      questionStyle: "MCAT Psych/Soc questions are passage-based. Present a short passage describing a psychological study, sociological observation, or behavioral experiment, then ask questions about psychological and sociological concepts. Include research methodology questions. 4 answer choices.",
      realTestQuestionCount: 59,
      timePerQuestion: 95,
    },
  },
  toefl: {
    "Reading": {
      topics: [
        "Factual Information questions", "Negative Factual Information questions",
        "Inference questions", "Rhetorical Purpose questions",
        "Vocabulary in context", "Reference questions",
        "Sentence Insertion questions", "Prose Summary questions",
        "Academic topics: natural science, social science, arts, history"
      ],
      questionStyle: "TOEFL Reading presents academic passages (200-300 words for this platform) on university-level topics, followed by comprehension questions. Questions test understanding of stated facts, implied information, vocabulary, text organization, and summary skills. Language should be academic but accessible to non-native speakers. 4 answer choices.",
      realTestQuestionCount: 20,
      timePerQuestion: 108,
    },
    "Listening": {
      topics: [
        "Main idea and purpose", "Detail questions", "Function of speech questions",
        "Speaker's attitude and opinion", "Organization and connecting information",
        "Inference questions", "Academic lectures (various subjects)",
        "Campus conversations (student services, academic advising)"
      ],
      questionStyle: "TOEFL Listening questions are based on audio lectures and conversations. For this platform, present a written transcript excerpt of a lecture or conversation (100-200 words), then ask comprehension questions. Use natural spoken language patterns including fillers, self-corrections, and discourse markers. 4 answer choices.",
      realTestQuestionCount: 28,
      timePerQuestion: 60,
    },
    "Speaking": {
      topics: [
        "Independent speaking (personal preference/opinion)",
        "Integrated speaking (reading + listening + speaking)",
        "Campus situation topics", "Academic lecture summaries",
        "Comparing viewpoints", "Explaining processes"
      ],
      questionStyle: "TOEFL Speaking tasks ask test-takers to speak on various topics. For this platform, present a prompt scenario and ask which response strategy would be most effective, or present a sample response and ask to identify its strengths/weaknesses. 4 answer choices.",
      realTestQuestionCount: 4,
      timePerQuestion: 120,
    },
    "Writing": {
      topics: [
        "Integrated writing (reading + listening summary)",
        "Independent writing (essay on given topic)",
        "Academic Discussion (respond to professor's question and classmates' posts)",
        "Argument construction", "Evidence synthesis", "Compare and contrast"
      ],
      questionStyle: "TOEFL Writing tasks involve essay writing. For this platform, present writing prompts and ask about best thesis statements, organizational strategies, evidence use, or common errors. Include sample passages and ask about revision strategies. 4 answer choices.",
      realTestQuestionCount: 2,
      timePerQuestion: 120,
    },
  },
};

export function getTestConfig(testSlug: string, section: string): TestSectionConfig | null {
  return testConfigs[testSlug]?.[section] || null;
}

export async function generateDynamicQuestions(
  testSlug: string,
  testName: string,
  section: string,
  testTypeId: number,
  count: number,
  difficulty?: string
): Promise<Array<{
  id: number;
  testTypeId: number;
  section: string;
  content: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  topic: string;
  trapType: string | null;
  timeEstimate: number;
}>> {
  const config = getTestConfig(testSlug, section);
  if (!config) {
    return [];
  }

  const difficultyMix = difficulty
    ? `All questions should be ${difficulty} difficulty.`
    : "Include a realistic mix: approximately 30% easy, 45% medium, and 25% hard questions, matching the actual test difficulty curve.";

  const prompt = `Generate exactly ${count} unique, high-quality ${testName} practice questions for the "${section}" section.

TEST FORMAT REQUIREMENTS:
${config.questionStyle}

TOPICS TO COVER: ${config.topics.join(", ")}

DIFFICULTY: ${difficultyMix}

CRITICAL REQUIREMENTS:
- Every question MUST feel like it came from an actual ${testName} exam
- Use the exact same question formats, phrasing styles, and answer choice patterns as the real test
- Include passage-based questions where the real test uses them
- Questions must be completely original but indistinguishable from real test questions
- Include realistic distractors (wrong answers) that match common student mistakes
- Explanations should be thorough and educational

Return a JSON object with a "questions" key containing an array of exactly ${count} objects. Each object has:
- "content": string (full question text with any passage context)
- "options": array of exactly 4 strings
- "correctAnswer": integer (0, 1, 2, or 3)
- "explanation": string (detailed explanation)
- "difficulty": string ("easy", "medium", or "hard")
- "topic": string
- "trapType": string (one of: misread, arithmetic_slip, wrong_assumption, trap_selection, conceptual_gap, time_pressure, careless_error, overthinking)
- "timeEstimate": integer (seconds, use ${config.timePerQuestion} as baseline)`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a world-class ${testName} test preparation expert who has authored official practice tests. Generate questions that are indistinguishable from real ${testName} questions in format, difficulty, and style. Your questions should match the latest test format and content specifications.`,
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.9,
      max_tokens: 16000,
      response_format: { type: "json_object" },
    });

    const text = response.choices[0]?.message?.content?.trim();
    if (!text) return [];

    const obj = JSON.parse(text);
    const parsed = Array.isArray(obj) ? obj : (obj.questions || obj.data || []);

    const results: Array<any> = [];

    for (const q of parsed) {
      if (!q.content || !q.options || q.options.length !== 4) continue;
      let ca = q.correctAnswer;
      if (Array.isArray(ca)) ca = ca[0];
      ca = parseInt(String(ca));
      if (isNaN(ca) || ca < 0 || ca > 3) ca = 0;

      try {
        const [inserted] = await db.insert(questions).values({
          testTypeId,
          section,
          content: q.content,
          options: q.options,
          correctAnswer: ca,
          explanation: q.explanation || "",
          difficulty: difficulties.includes(q.difficulty) ? q.difficulty : "medium",
          topic: q.topic || config.topics[0],
          trapType: trapTypes.includes(q.trapType) ? q.trapType : "conceptual_gap",
          timeEstimate: parseInt(String(q.timeEstimate)) || config.timePerQuestion,
        }).returning();
        results.push(inserted);
      } catch (err: any) {
        console.error("Failed to save generated question:", err.message);
      }
    }

    return results;
  } catch (err: any) {
    console.error(`Dynamic generation failed for ${testName} ${section}:`, err.message);
    return [];
  }
}
