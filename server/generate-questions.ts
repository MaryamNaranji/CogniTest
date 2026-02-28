import { db } from "./db";
import { questions, testTypes } from "@shared/schema";
import { eq } from "drizzle-orm";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const testSections: Record<string, { sections: string[]; topics: Record<string, string[]> }> = {
  sat: {
    sections: ["Reading & Writing", "Math"],
    topics: {
      "Reading & Writing": [
        "Reading Comprehension", "Command of Evidence", "Words in Context",
        "Text Structure and Purpose", "Cross-Text Connections", "Central Ideas and Details",
        "Inferences", "Rhetorical Synthesis", "Transitions", "Boundaries",
        "Form Structure and Sense", "Standard English Conventions"
      ],
      "Math": [
        "Linear Equations", "Systems of Equations", "Quadratic Functions",
        "Polynomial Functions", "Ratios and Proportions", "Percentages",
        "Statistics and Probability", "Geometry and Trigonometry",
        "Exponential Functions", "Data Analysis", "Word Problems", "Algebra"
      ],
    },
  },
  act: {
    sections: ["English", "Mathematics", "Reading", "Science"],
    topics: {
      "English": [
        "Grammar and Usage", "Punctuation", "Sentence Structure",
        "Rhetorical Strategy", "Organization", "Style and Tone",
        "Word Choice", "Redundancy", "Subject-Verb Agreement", "Verb Tense"
      ],
      "Mathematics": [
        "Pre-Algebra", "Elementary Algebra", "Intermediate Algebra",
        "Coordinate Geometry", "Plane Geometry", "Trigonometry",
        "Matrices", "Functions", "Probability", "Statistics"
      ],
      "Reading": [
        "Prose Fiction", "Social Science", "Humanities", "Natural Science",
        "Main Idea", "Supporting Details", "Inferences", "Vocabulary in Context",
        "Author's Purpose", "Comparative Reading"
      ],
      "Science": [
        "Data Representation", "Research Summaries", "Conflicting Viewpoints",
        "Biology", "Chemistry", "Physics", "Earth Science",
        "Experimental Design", "Scientific Reasoning", "Data Interpretation"
      ],
    },
  },
  gre: {
    sections: ["Verbal Reasoning", "Quantitative Reasoning", "Analytical Writing"],
    topics: {
      "Verbal Reasoning": [
        "Text Completion", "Sentence Equivalence", "Reading Comprehension",
        "Critical Reasoning", "Vocabulary in Context", "Author's Purpose",
        "Logical Structure", "Inference", "Argument Analysis", "Tone and Attitude"
      ],
      "Quantitative Reasoning": [
        "Arithmetic", "Algebra", "Geometry", "Data Analysis",
        "Number Properties", "Probability", "Combinatorics",
        "Word Problems", "Quantitative Comparison", "Statistics"
      ],
      "Analytical Writing": [
        "Issue Analysis", "Argument Analysis", "Critical Thinking",
        "Logical Reasoning", "Evidence Evaluation", "Thesis Development"
      ],
    },
  },
  mcat: {
    sections: [
      "Chemical & Physical Foundations",
      "Critical Analysis & Reasoning",
      "Biological & Biochemical Foundations",
      "Psychological & Social Foundations",
    ],
    topics: {
      "Chemical & Physical Foundations": [
        "General Chemistry", "Organic Chemistry", "Physics: Mechanics",
        "Physics: Electricity", "Physics: Thermodynamics", "Biochemistry",
        "Physics: Optics and Waves", "Electrochemistry", "Acid-Base Chemistry",
        "Kinetics and Equilibrium"
      ],
      "Critical Analysis & Reasoning": [
        "Humanities Passages", "Social Sciences Passages", "Ethics and Philosophy",
        "Argument Evaluation", "Inference and Deduction", "Rhetorical Analysis",
        "Author's Perspective", "Comparative Analysis", "Logical Reasoning",
        "Passage Structure"
      ],
      "Biological & Biochemical Foundations": [
        "Molecular Biology", "Cell Biology", "Genetics", "Microbiology",
        "Anatomy and Physiology", "Biochemistry: Metabolism",
        "Biochemistry: Proteins", "Immunology", "Evolution",
        "Organ Systems"
      ],
      "Psychological & Social Foundations": [
        "Behavioral Neuroscience", "Sensation and Perception", "Learning and Memory",
        "Cognition and Language", "Motivation and Emotion", "Personality",
        "Social Psychology", "Sociology Concepts", "Demographics and Inequality",
        "Health Psychology"
      ],
    },
  },
  toefl: {
    sections: ["Reading", "Listening", "Speaking", "Writing"],
    topics: {
      "Reading": [
        "Academic Vocabulary", "Main Idea", "Supporting Details",
        "Inference", "Reference Questions", "Sentence Insertion",
        "Rhetorical Purpose", "Factual Information", "Negative Factual Information",
        "Prose Summary"
      ],
      "Listening": [
        "Main Idea", "Supporting Details", "Speaker's Attitude",
        "Organization", "Connecting Content", "Inference",
        "Academic Lectures", "Campus Conversations", "Purpose Questions",
        "Function of Speech"
      ],
      "Speaking": [
        "Independent Opinion", "Campus Situations", "Academic Content Summary",
        "Lecture Summary", "Integrated Tasks", "Personal Preference"
      ],
      "Writing": [
        "Integrated Essay", "Independent Essay", "Academic Discussion",
        "Summarization", "Argument Construction", "Compare and Contrast"
      ],
    },
  },
};

const trapTypes = [
  "misread", "arithmetic_slip", "wrong_assumption", "trap_selection",
  "conceptual_gap", "time_pressure", "careless_error", "overthinking"
];

const difficulties = ["easy", "medium", "hard"];

async function generateQuestionsForSection(
  testSlug: string,
  testName: string,
  section: string,
  topics: string[],
  testTypeId: number,
  count: number
): Promise<void> {
  const topicList = topics.join(", ");

  const prompt = `Generate exactly ${count} unique, high-quality practice questions for the ${testName} test, "${section}" section.

REQUIREMENTS:
- Questions should be realistic and match the actual ${testName} test format, difficulty, and style
- Cover these topics across the questions: ${topicList}
- Include a mix of difficulties: easy, medium, and hard
- Each question must have exactly 4 answer options (A, B, C, D)
- Provide detailed explanations for why the correct answer is right and why other options are wrong
- Questions should test critical thinking, not just memorization
- For math/science questions, include actual calculations and formulas where appropriate
- Make questions feel like they come from a real standardized test

Return a JSON object with a "questions" key containing an array. Each question object has:
- "content": string (the full question text, include any passage context inline)
- "options": string[] (exactly 4 options)
- "correctAnswer": number (a single integer: 0=A, 1=B, 2=C, 3=D)
- "explanation": string (detailed explanation of correct answer and why others are wrong)
- "difficulty": string ("easy", "medium", or "hard")
- "topic": string (one of: ${topicList})
- "trapType": string (one of: misread, arithmetic_slip, wrong_assumption, trap_selection, conceptual_gap, time_pressure, careless_error, overthinking)
- "timeEstimate": number (seconds, typically 60-180)

IMPORTANT: correctAnswer must be a single integer, not an array.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert test preparation content creator specializing in ${testName}. You create questions that closely mirror the actual test format, covering content from recent years. Generate original, high-quality questions that would appear on a real ${testName} exam.`,
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 16000,
      response_format: { type: "json_object" },
    });

    const text = response.choices[0]?.message?.content?.trim();
    if (!text) {
      console.error(`No response for ${testName} - ${section}`);
      return;
    }

    const obj = JSON.parse(text);
    const parsed = Array.isArray(obj) ? obj : (obj.questions || obj.data || []);
    if (!Array.isArray(parsed)) {
      console.error(`Invalid response format for ${testName} - ${section}`);
      return;
    }

    let inserted = 0;
    for (const q of parsed) {
      try {
        if (!q.content || !q.options || q.options.length !== 4 || q.correctAnswer === undefined) {
          continue;
        }
        let ca = q.correctAnswer;
        if (Array.isArray(ca)) ca = ca[0];
        ca = parseInt(String(ca));
        if (isNaN(ca) || ca < 0 || ca > 3) ca = 0;
        await db.insert(questions).values({
          testTypeId,
          section,
          content: q.content,
          options: q.options,
          correctAnswer: ca,
          explanation: q.explanation || "",
          difficulty: difficulties.includes(q.difficulty) ? q.difficulty : "medium",
          topic: q.topic || topics[0],
          trapType: trapTypes.includes(q.trapType) ? q.trapType : "conceptual_gap",
          timeEstimate: q.timeEstimate || 90,
        });
        inserted++;
      } catch (err: any) {
        console.error(`Failed to insert question: ${err.message}`);
      }
    }
    console.log(`  ✓ ${section}: ${inserted} questions inserted`);
  } catch (err: any) {
    console.error(`  ✗ ${section}: Generation failed - ${err.message}`);
  }
}

export async function generateAllQuestions(): Promise<{ total: number; byTest: Record<string, number> }> {
  console.log("Starting comprehensive question generation...\n");

  const allTestTypes = await db.select().from(testTypes);
  const byTest: Record<string, number> = {};
  let total = 0;

  for (const test of allTestTypes) {
    const config = testSections[test.slug];
    if (!config) {
      console.log(`Skipping ${test.name} - no configuration found`);
      continue;
    }

    console.log(`\n📝 Generating questions for ${test.name}...`);
    const existingCount = await db.select().from(questions).where(eq(questions.testTypeId, test.id));
    console.log(`  Currently has ${existingCount.length} questions`);

    let testTotal = existingCount.length;

    for (const section of config.sections) {
      const topics = config.topics[section] || [];
      const questionsPerSection = section === "Analytical Writing" || section === "Speaking" ? 8 : 20;

      await generateQuestionsForSection(
        test.slug,
        test.name,
        section,
        topics,
        test.id,
        questionsPerSection
      );

      const sectionCount = await db.select().from(questions).where(eq(questions.testTypeId, test.id));
      const newCount = sectionCount.length - testTotal;
      testTotal = sectionCount.length;
      total += newCount;
    }

    byTest[test.name] = testTotal;
    console.log(`  Total for ${test.name}: ${testTotal} questions`);
  }

  console.log(`\n✅ Generation complete! Total questions in database: ${total + 18}`);
  return { total, byTest };
}
