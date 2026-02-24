import { db } from "./db";
import { testTypes, questions } from "@shared/schema";
import { storage } from "./storage";

const testTypeData = [
  {
    name: "SAT",
    slug: "sat",
    description: "College Admissions Test",
    fullDescription: "The SAT is a standardized test widely used for college admissions in the United States. It tests reading comprehension, writing and language, and mathematics. The digital SAT features adaptive testing where the difficulty of the second module depends on performance in the first module.",
    icon: "S",
    color: "blue",
    sections: ["Reading & Writing", "Math"],
    totalScore: "400-1600",
    duration: "2 hours 14 min",
    questionCount: 154,
  },
  {
    name: "ACT",
    slug: "act",
    description: "College Readiness Assessment",
    fullDescription: "The ACT is a standardized test used for college admissions. It measures academic readiness in English, Mathematics, Reading, and Science, with an optional Writing section. The ACT is curriculum-based, testing what students learn in school.",
    icon: "A",
    color: "green",
    sections: ["English", "Mathematics", "Reading", "Science"],
    totalScore: "1-36",
    duration: "2 hours 55 min",
    questionCount: 215,
  },
  {
    name: "GRE",
    slug: "gre",
    description: "Graduate School Admissions",
    fullDescription: "The GRE General Test measures verbal reasoning, quantitative reasoning, and analytical writing skills that are critical for success in graduate school. It is accepted by thousands of graduate and business schools worldwide.",
    icon: "G",
    color: "purple",
    sections: ["Verbal Reasoning", "Quantitative Reasoning", "Analytical Writing"],
    totalScore: "260-340",
    duration: "1 hour 58 min",
    questionCount: 82,
  },
  {
    name: "MCAT",
    slug: "mcat",
    description: "Medical School Admissions",
    fullDescription: "The MCAT is a standardized, multiple-choice examination designed to assess problem solving, critical thinking, natural science concepts, and writing skills necessary for the study of medicine. It covers biological sciences, physical sciences, psychology, and critical analysis.",
    icon: "M",
    color: "rose",
    sections: ["Chemical & Physical Foundations", "Critical Analysis & Reasoning", "Biological & Biochemical Foundations", "Psychological & Social Foundations"],
    totalScore: "472-528",
    duration: "7 hours 30 min",
    questionCount: 230,
  },
  {
    name: "TOEFL",
    slug: "toefl",
    description: "English Language Proficiency",
    fullDescription: "The TOEFL iBT test measures your ability to use and understand English at the university level. It evaluates how well you combine reading, listening, speaking, and writing skills to perform academic tasks.",
    icon: "T",
    color: "amber",
    sections: ["Reading", "Listening", "Speaking", "Writing"],
    totalScore: "0-120",
    duration: "2 hours",
    questionCount: 36,
  },
];

const sampleQuestions: Record<string, Array<{
  section: string;
  content: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  topic: string;
  trapType: string | null;
  timeEstimate: number;
}>> = {
  sat: [
    {
      section: "Reading & Writing",
      content: "The author's primary purpose in the passage is to challenge the conventional understanding of photosynthesis by presenting evidence that certain organisms can perform a modified version of this process in the absence of sunlight. Which choice best describes the function of the third paragraph in relation to the passage as a whole?",
      options: [
        "It introduces a counterargument to the author's main thesis",
        "It provides specific examples that support the claim made in the first paragraph",
        "It presents the methodology used in the research being discussed",
        "It transitions from describing the phenomenon to explaining its implications"
      ],
      correctAnswer: 3,
      explanation: "The third paragraph serves as a transition point in the passage. After the first two paragraphs establish the phenomenon of modified photosynthesis, the third paragraph shifts to discussing what this means for our understanding of biology and potential applications.",
      difficulty: "medium",
      topic: "Reading Comprehension",
      trapType: "misread",
      timeEstimate: 90,
    },
    {
      section: "Reading & Writing",
      content: "A researcher studying urban wildlife populations found that raccoon populations in cities with more than 500,000 residents were 3.2 times larger than those in cities with fewer than 100,000 residents. The researcher concluded that larger cities necessarily provide better habitats for raccoons. Which finding, if true, would most weaken this conclusion?",
      options: [
        "Raccoons in larger cities have shorter average lifespans than those in smaller cities",
        "The study did not account for the ratio of green spaces to total area in each city",
        "Many raccoons in larger cities rely on human food waste rather than natural food sources",
        "Raccoon population density per square mile is actually similar across cities of all sizes"
      ],
      correctAnswer: 3,
      explanation: "If raccoon population density per square mile is similar across cities of all sizes, then the larger total population in bigger cities is simply a function of there being more square miles, not because larger cities provide 'better habitats.' This directly undermines the researcher's causal conclusion.",
      difficulty: "hard",
      topic: "Critical Reasoning",
      trapType: "wrong_assumption",
      timeEstimate: 120,
    },
    {
      section: "Math",
      content: "A function f is defined by f(x) = 2x^2 - 8x + 6. What is the minimum value of f(x)?",
      options: ["-2", "-4", "0", "2"],
      correctAnswer: 0,
      explanation: "To find the minimum, complete the square: f(x) = 2(x^2 - 4x) + 6 = 2(x^2 - 4x + 4 - 4) + 6 = 2(x-2)^2 - 8 + 6 = 2(x-2)^2 - 2. The minimum value is -2, occurring when x = 2.",
      difficulty: "medium",
      topic: "Algebra",
      trapType: "arithmetic_slip",
      timeEstimate: 90,
    },
    {
      section: "Math",
      content: "In a survey of 200 students, 120 said they enjoy reading, 90 said they enjoy sports, and 50 said they enjoy both. How many students enjoy neither reading nor sports?",
      options: ["40", "50", "60", "70"],
      correctAnswer: 0,
      explanation: "Using the inclusion-exclusion principle: Students who enjoy at least one = 120 + 90 - 50 = 160. Students who enjoy neither = 200 - 160 = 40.",
      difficulty: "easy",
      topic: "Statistics",
      trapType: null,
      timeEstimate: 60,
    },
    {
      section: "Reading & Writing",
      content: "Select the most effective transition to connect the two ideas:\n\n'The experiment demonstrated that plants grown under blue light developed stronger root systems. _______ the researchers noted that these plants also showed increased resistance to common soil-borne diseases.'",
      options: [
        "However,",
        "In contrast,",
        "Furthermore,",
        "Nevertheless,"
      ],
      correctAnswer: 2,
      explanation: "'Furthermore' is the correct transition because the second sentence adds supporting information that builds upon the first finding. Both sentences describe positive outcomes of blue light, making an additive transition appropriate.",
      difficulty: "easy",
      topic: "Grammar & Transitions",
      trapType: "elimination_failure",
      timeEstimate: 45,
    },
  ],
  act: [
    {
      section: "English",
      content: "Read the sentence and choose the best alternative to the underlined portion:\n\n'The committee, after reviewing all applications, have decided to award three scholarships this year.'",
      options: [
        "have decided",
        "has decided",
        "are deciding",
        "were deciding"
      ],
      correctAnswer: 1,
      explanation: "'Committee' is a collective noun that takes a singular verb. The correct form is 'has decided.' The intervening phrase 'after reviewing all applications' is set off by commas and does not affect subject-verb agreement.",
      difficulty: "medium",
      topic: "Grammar",
      trapType: "misread",
      timeEstimate: 45,
    },
    {
      section: "Mathematics",
      content: "If 3x + 7 = 22, what is the value of 6x + 14?",
      options: ["30", "37", "44", "51"],
      correctAnswer: 2,
      explanation: "Notice that 6x + 14 = 2(3x + 7). Since 3x + 7 = 22, then 6x + 14 = 2(22) = 44. You don't need to solve for x first.",
      difficulty: "easy",
      topic: "Algebra",
      trapType: null,
      timeEstimate: 30,
    },
    {
      section: "Reading",
      content: "Based on the passage, the narrator's attitude toward the old farmhouse can best be described as:",
      options: [
        "Dismissive and uninterested",
        "Nostalgic yet realistic",
        "Overwhelmingly enthusiastic",
        "Fearful and cautious"
      ],
      correctAnswer: 1,
      explanation: "The narrator fondly remembers childhood experiences at the farmhouse (nostalgia) while acknowledging its current state of disrepair and the impossibility of returning to those times (realism).",
      difficulty: "medium",
      topic: "Reading Comprehension",
      trapType: "wrong_assumption",
      timeEstimate: 75,
    },
    {
      section: "Science",
      content: "A student measures the pH of four solutions. Solution A has a pH of 3, Solution B has a pH of 7, Solution C has a pH of 11, and Solution D has a pH of 5. Which solution is the most acidic?",
      options: ["Solution A", "Solution B", "Solution C", "Solution D"],
      correctAnswer: 0,
      explanation: "pH measures acidity on a scale of 0-14. Lower pH values indicate stronger acidity. Solution A with pH 3 is the most acidic. Solution B (pH 7) is neutral, and Solution C (pH 11) is basic.",
      difficulty: "easy",
      topic: "Chemistry",
      trapType: null,
      timeEstimate: 30,
    },
  ],
  gre: [
    {
      section: "Verbal Reasoning",
      content: "The professor's lectures were anything but ______; students frequently found themselves riveted by her ability to make even the most arcane topics accessible and engaging.",
      options: ["pedantic", "soporific", "erudite", "compelling"],
      correctAnswer: 1,
      explanation: "'Anything but' indicates the opposite quality. Since students were 'riveted' and found lectures 'engaging,' the blank must mean boring or sleep-inducing. 'Soporific' (tending to cause sleep) is the best answer because it's the opposite of engaging.",
      difficulty: "medium",
      topic: "Vocabulary",
      trapType: "trap_selection",
      timeEstimate: 60,
    },
    {
      section: "Quantitative Reasoning",
      content: "If the average (arithmetic mean) of 5 numbers is 12, and the average of 3 of those numbers is 10, what is the average of the other 2 numbers?",
      options: ["14", "15", "16", "18"],
      correctAnswer: 1,
      explanation: "Total sum of 5 numbers = 5 x 12 = 60. Sum of 3 numbers = 3 x 10 = 30. Sum of remaining 2 = 60 - 30 = 30. Average of remaining 2 = 30/2 = 15.",
      difficulty: "medium",
      topic: "Statistics",
      trapType: "arithmetic_slip",
      timeEstimate: 75,
    },
    {
      section: "Verbal Reasoning",
      content: "Select TWO answer choices that best complete the sentence and produce sentences that are alike in meaning:\n\nThe diplomat's remarks were deliberately ______, designed to avoid committing to any specific course of action.",
      options: ["ambiguous", "bellicose", "equivocal", "transparent", "forthright"],
      correctAnswer: 0,
      explanation: "Both 'ambiguous' and 'equivocal' mean having multiple interpretations or being intentionally vague. Since the diplomat wanted to avoid commitment, deliberately vague/unclear language fits perfectly.",
      difficulty: "hard",
      topic: "Sentence Equivalence",
      trapType: "elimination_failure",
      timeEstimate: 90,
    },
  ],
  mcat: [
    {
      section: "Chemical & Physical Foundations",
      content: "A gas at 300 K and 1 atm occupies a volume of 10 L. If the temperature is increased to 600 K while keeping the pressure constant, what will be the new volume?",
      options: ["5 L", "10 L", "15 L", "20 L"],
      correctAnswer: 3,
      explanation: "Using Charles's Law (V1/T1 = V2/T2 at constant pressure): 10/300 = V2/600. V2 = (10 x 600)/300 = 20 L. When temperature doubles at constant pressure, volume doubles.",
      difficulty: "easy",
      topic: "Gas Laws",
      trapType: null,
      timeEstimate: 60,
    },
    {
      section: "Biological & Biochemical Foundations",
      content: "During DNA replication, which enzyme is responsible for unwinding the double helix at the replication fork?",
      options: ["DNA polymerase", "Helicase", "Primase", "Ligase"],
      correctAnswer: 1,
      explanation: "Helicase is the enzyme that unwinds the DNA double helix at the replication fork by breaking hydrogen bonds between complementary base pairs. DNA polymerase synthesizes new DNA, primase creates RNA primers, and ligase joins Okazaki fragments.",
      difficulty: "easy",
      topic: "Molecular Biology",
      trapType: "conceptual_gap",
      timeEstimate: 45,
    },
    {
      section: "Critical Analysis & Reasoning",
      content: "The author argues that the placebo effect in clinical trials is not merely a methodological nuisance but rather reveals something fundamental about the relationship between mind and body. Which of the following, if true, would most strengthen this argument?",
      options: [
        "Some patients in placebo groups show measurable physiological changes, not just subjective symptom improvement",
        "The placebo effect is stronger in cultures where medical authority is more respected",
        "Pharmaceutical companies have lobbied to reduce the emphasis on placebo groups in trials",
        "Patients who know they are receiving a placebo rarely show improvement"
      ],
      correctAnswer: 0,
      explanation: "Measurable physiological changes (not just reported feelings) demonstrate an objective mind-body connection, directly supporting the argument that the placebo effect reveals something fundamental about this relationship.",
      difficulty: "hard",
      topic: "Critical Analysis",
      trapType: "wrong_assumption",
      timeEstimate: 120,
    },
  ],
  toefl: [
    {
      section: "Reading",
      content: "According to the passage, the primary reason for the decline of coral reefs in the Caribbean is:",
      options: [
        "Overfishing of herbivorous species that control algae growth",
        "Rising ocean temperatures due to climate change",
        "Pollution from agricultural runoff along coastal areas",
        "Natural predation by crown-of-thorns starfish"
      ],
      correctAnswer: 1,
      explanation: "The passage states that rising ocean temperatures due to climate change are the primary driver of coral bleaching and reef decline in the Caribbean, though it acknowledges other contributing factors.",
      difficulty: "medium",
      topic: "Reading Comprehension",
      trapType: "misread",
      timeEstimate: 90,
    },
    {
      section: "Listening",
      content: "The professor mentions the Industrial Revolution primarily in order to:",
      options: [
        "Criticize the environmental damage caused by early factories",
        "Provide historical context for the economic theories being discussed",
        "Compare modern manufacturing techniques with historical ones",
        "Argue that technological progress inevitably leads to social inequality"
      ],
      correctAnswer: 1,
      explanation: "The professor uses the Industrial Revolution as a historical example to contextualize the economic theories being discussed in the lecture, not to critique it or draw comparisons.",
      difficulty: "medium",
      topic: "Listening Comprehension",
      trapType: "wrong_assumption",
      timeEstimate: 60,
    },
    {
      section: "Writing",
      content: "Choose the sentence that best combines the two ideas:\n\n1. 'The university implemented a new recycling program.'\n2. 'The program reduced campus waste by 40 percent in its first year.'",
      options: [
        "The university implemented a new recycling program, and it reduced campus waste by 40 percent in its first year.",
        "The new recycling program implemented by the university reduced campus waste by 40 percent in its first year.",
        "The university implemented a new recycling program because it reduced campus waste by 40 percent in its first year.",
        "Although the university implemented a new recycling program, it reduced campus waste by 40 percent in its first year."
      ],
      correctAnswer: 1,
      explanation: "Option B most effectively combines the two sentences by using a participial phrase to embed the first idea within the second, creating a more concise and flowing sentence. Option A is grammatically correct but less elegant. Option C implies causation in the wrong direction. Option D incorrectly uses a concessive conjunction.",
      difficulty: "easy",
      topic: "Sentence Combining",
      trapType: null,
      timeEstimate: 45,
    },
  ],
};

export async function seedDatabase() {
  const existingTests = await db.select().from(testTypes);
  if (existingTests.length > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database...");

  for (const testData of testTypeData) {
    const testType = await storage.createTestType(testData);
    console.log(`Created test type: ${testType.name}`);

    const testQuestions = sampleQuestions[testType.slug];
    if (testQuestions) {
      for (const q of testQuestions) {
        await storage.createQuestion({
          testTypeId: testType.id,
          ...q,
        });
      }
      console.log(`Added ${testQuestions.length} questions for ${testType.name}`);
    }
  }

  console.log("Database seeding complete!");
}
