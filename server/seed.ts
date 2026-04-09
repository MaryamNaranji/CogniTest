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
    {
      section: "Reading & Writing",
      content: "The following sentence contains a punctuation error. Choose the option that corrects it:\n\n'Scientists have discovered three new species of deep-sea fish; all of them, possess bioluminescent organs that produce light in complete darkness.'",
      options: [
        "Scientists have discovered three new species of deep-sea fish, all of them possess bioluminescent organs that produce light in complete darkness.",
        "Scientists have discovered three new species of deep-sea fish; all of them possess bioluminescent organs that produce light in complete darkness.",
        "Scientists have discovered three new species of deep-sea fish: all of them, possess bioluminescent organs that produce light in complete darkness.",
        "Scientists have discovered three new species of deep-sea fish — all of them, possess bioluminescent organs that produce light in complete darkness."
      ],
      correctAnswer: 1,
      explanation: "The comma after 'them' is unnecessary and incorrectly separates the subject ('all of them') from its verb ('possess'). The semicolon correctly joins two related independent clauses, and removing the errant comma gives the second clause a clean subject-verb structure.",
      difficulty: "medium",
      topic: "Grammar & Punctuation",
      trapType: "elimination_failure",
      timeEstimate: 60,
    },
    {
      section: "Reading & Writing",
      content: "Read the passage excerpt and answer the question:\n\n'Urban gardens have proliferated across many cities, transforming vacant lots into vibrant green spaces. Proponents argue these gardens improve mental health, reduce urban heat, and strengthen community bonds. Critics, however, contend that the land could be better used for affordable housing.'\n\nWhich of the following best describes the author's perspective on urban gardens?",
      options: [
        "The author strongly advocates for urban gardens over affordable housing.",
        "The author presents a balanced view by acknowledging both benefits and criticisms.",
        "The author believes critics are wrong to oppose urban gardens.",
        "The author thinks urban gardens are harmful to community development."
      ],
      correctAnswer: 1,
      explanation: "The passage presents both sides: proponents' claims (mental health, heat reduction, community bonds) and critics' objections (land for housing). The word 'however' signals a contrast without the author siding with either position, indicating a balanced, neutral perspective.",
      difficulty: "easy",
      topic: "Reading Comprehension",
      trapType: "misread",
      timeEstimate: 75,
    },
  ],
  act: [
    {
      section: "English",
      content: "Read the sentence and choose the best alternative to the underlined portion:\n\n'The committee, after reviewing all applications, have decided to award three scholarships this year.'",
      options: ["have decided", "has decided", "are deciding", "were deciding"],
      correctAnswer: 1,
      explanation: "'Committee' is a collective noun that takes a singular verb. The correct form is 'has decided.' The intervening phrase 'after reviewing all applications' is set off by commas and does not affect subject-verb agreement.",
      difficulty: "medium",
      topic: "Grammar",
      trapType: "misread",
      timeEstimate: 45,
    },
    {
      section: "English",
      content: "Which of the following is the best revision of the underlined portion?\n\n'Running down the street, the rain began to fall heavily on Marcus.'",
      options: [
        "Running down the street, the rain began to fall heavily on Marcus.",
        "As Marcus ran down the street, the rain began to fall heavily on him.",
        "Marcus was running down the street, and the rain began to fall heavily.",
        "The rain began to fall heavily, running down the street on Marcus."
      ],
      correctAnswer: 1,
      explanation: "The original sentence has a dangling modifier — 'Running down the street' incorrectly modifies 'the rain.' Option B correctly places 'Marcus' as the subject performing the running action, fixing the dangling modifier.",
      difficulty: "medium",
      topic: "Sentence Structure",
      trapType: "misread",
      timeEstimate: 50,
    },
    {
      section: "English",
      content: "Choose the option that best maintains the essay's formal tone:\n\n'The results of the study were ______ by the scientific community.'",
      options: ["looked at", "checked out", "scrutinized", "gone over"],
      correctAnswer: 2,
      explanation: "'Scrutinized' is the most formal and precise word choice. 'Looked at,' 'checked out,' and 'gone over' are all informal, colloquial expressions that would be inappropriate in formal academic writing.",
      difficulty: "easy",
      topic: "Word Choice",
      trapType: null,
      timeEstimate: 30,
    },
    {
      section: "English",
      content: "Identify the error in the following sentence:\n\n'Neither the students nor the teacher were satisfied with the exam results.'",
      options: [
        "Neither...nor should be either...or",
        "'were' should be 'was' because the subject closer to the verb is singular",
        "The sentence has no error",
        "'satisfied' should be 'satisfying'"
      ],
      correctAnswer: 1,
      explanation: "With 'neither...nor' constructions, the verb agrees with the subject closest to it. Since 'teacher' (singular) is closest to the verb, the correct form is 'was,' not 'were.'",
      difficulty: "hard",
      topic: "Subject-Verb Agreement",
      trapType: "elimination_failure",
      timeEstimate: 55,
    },
    {
      section: "English",
      content: "Which punctuation correctly completes the sentence?\n\n'The recipe called for three ingredients ______ flour, sugar, and butter.'",
      options: [
        "The recipe called for three ingredients, flour, sugar, and butter.",
        "The recipe called for three ingredients: flour, sugar, and butter.",
        "The recipe called for three ingredients; flour, sugar, and butter.",
        "The recipe called for three ingredients — flour, sugar, and butter."
      ],
      correctAnswer: 1,
      explanation: "A colon is the correct punctuation to introduce a list that directly follows an independent clause. Option B is correct. A semicolon (option C) joins independent clauses, not introductory phrases with lists.",
      difficulty: "easy",
      topic: "Punctuation",
      trapType: null,
      timeEstimate: 35,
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
      options: ["Dismissive and uninterested", "Nostalgic yet realistic", "Overwhelmingly enthusiastic", "Fearful and cautious"],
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
    {
      section: "Verbal Reasoning",
      content: "The scientist's findings were considered ______ by her peers; they expected revolutionary insights but were instead presented with incremental, expected results.",
      options: ["groundbreaking", "contentious", "pedestrian", "esoteric"],
      correctAnswer: 2,
      explanation: "'Pedestrian' means ordinary or unimaginative — fitting because the peers expected revolutionary work but got incremental results. 'Groundbreaking' is the opposite. 'Contentious' means controversial, and 'esoteric' means obscure, neither of which fits the context.",
      difficulty: "hard",
      topic: "Vocabulary in Context",
      trapType: "trap_selection",
      timeEstimate: 75,
    },
    {
      section: "Verbal Reasoning",
      content: "The passage suggests that the relationship between economic growth and environmental protection is best described as:",
      options: [
        "Inherently contradictory and impossible to reconcile",
        "Complex, with potential for complementary approaches under certain conditions",
        "Straightforward, with economic growth always benefiting the environment",
        "Irrelevant, as environmental policy has no effect on economic outcomes"
      ],
      correctAnswer: 1,
      explanation: "The passage presents a nuanced view — while tensions exist between growth and protection, the author identifies specific conditions under which both can be pursued simultaneously. This rules out 'inherently contradictory' and 'straightforward' interpretations.",
      difficulty: "medium",
      topic: "Reading Comprehension",
      trapType: "misread",
      timeEstimate: 90,
    },
    {
      section: "Verbal Reasoning",
      content: "The critic's review was ______: it lavished praise on the author's prose style while simultaneously lamenting the novel's implausible plot.",
      options: ["laudatory", "ambivalent", "scathing", "perfunctory"],
      correctAnswer: 1,
      explanation: "'Ambivalent' (having mixed feelings) perfectly describes a review that both praises and criticizes different aspects of the same work. 'Laudatory' means purely complimentary, 'scathing' means purely negative, and 'perfunctory' means done without care.",
      difficulty: "medium",
      topic: "Vocabulary in Context",
      trapType: "elimination_failure",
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
      section: "Chemical & Physical Foundations",
      content: "Which of the following correctly ranks the bond lengths from shortest to longest?\n\nC≡C (triple bond), C=C (double bond), C-C (single bond)",
      options: [
        "C-C < C=C < C≡C",
        "C≡C < C=C < C-C",
        "C=C < C≡C < C-C",
        "All three have equal bond lengths"
      ],
      correctAnswer: 1,
      explanation: "As bond order increases, bond length decreases and bond strength increases. Triple bonds are shorter than double bonds, which are shorter than single bonds. Therefore: C≡C (shortest) < C=C < C-C (longest).",
      difficulty: "easy",
      topic: "Chemical Bonding",
      trapType: null,
      timeEstimate: 45,
    },
    {
      section: "Chemical & Physical Foundations",
      content: "A 2 kg block slides down a frictionless incline at 30° to the horizontal. What is the acceleration of the block? (g = 10 m/s²)",
      options: ["5 m/s²", "8.66 m/s²", "10 m/s²", "20 m/s²"],
      correctAnswer: 0,
      explanation: "On a frictionless incline, acceleration = g × sin(θ). At 30°: a = 10 × sin(30°) = 10 × 0.5 = 5 m/s². The mass does not affect the acceleration on a frictionless surface.",
      difficulty: "medium",
      topic: "Mechanics",
      trapType: "arithmetic_slip",
      timeEstimate: 75,
    },
    {
      section: "Chemical & Physical Foundations",
      content: "Which of the following solutions has the highest osmotic pressure at 25°C?\n\nAssume complete dissociation where applicable.",
      options: [
        "1 M glucose (C₆H₁₂O₆)",
        "0.5 M NaCl",
        "0.5 M CaCl₂",
        "1 M sucrose (C₁₂H₂₂O₁₁)"
      ],
      correctAnswer: 2,
      explanation: "Osmotic pressure depends on the total concentration of solute particles. CaCl₂ dissociates into 3 ions (Ca²⁺ + 2Cl⁻), so 0.5 M CaCl₂ → 1.5 M particles. NaCl → 1.0 M, glucose/sucrose → 0.5 M and 1.0 M respectively. 0.5 M CaCl₂ yields the most particles.",
      difficulty: "hard",
      topic: "Solutions & Colligative Properties",
      trapType: "conceptual_gap",
      timeEstimate: 90,
    },
    {
      section: "Chemical & Physical Foundations",
      content: "An object is thrown vertically upward with an initial velocity of 20 m/s. How long does it take to reach its maximum height? (g = 10 m/s²)",
      options: ["1 s", "2 s", "3 s", "4 s"],
      correctAnswer: 1,
      explanation: "At maximum height, the velocity is 0. Using v = v₀ - gt: 0 = 20 - 10t, so t = 2 seconds. The object decelerates at 10 m/s² due to gravity.",
      difficulty: "easy",
      topic: "Kinematics",
      trapType: null,
      timeEstimate: 45,
    },
    {
      section: "Biological & Biochemical Foundations",
      content: "During DNA replication, which enzyme is responsible for unwinding the double helix at the replication fork?",
      options: ["DNA polymerase", "Helicase", "Primase", "Ligase"],
      correctAnswer: 1,
      explanation: "Helicase is the enzyme that unwinds the DNA double helix at the replication fork by breaking hydrogen bonds between complementary base pairs.",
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
      section: "Reading",
      content: "The word 'pervasive' in paragraph 3 is closest in meaning to:",
      options: ["rare and unusual", "widespread and present everywhere", "temporary and short-lived", "deeply controversial"],
      correctAnswer: 1,
      explanation: "'Pervasive' means spreading widely throughout an area or group of people. Context clues in the paragraph indicate that the phenomenon being described affects many different regions and populations, confirming the meaning of 'widespread.'",
      difficulty: "easy",
      topic: "Vocabulary in Context",
      trapType: null,
      timeEstimate: 45,
    },
    {
      section: "Reading",
      content: "Which of the following best describes the organizational structure of the passage?",
      options: [
        "A problem is presented, followed by a series of proposed solutions",
        "A historical event is described in chronological order",
        "A claim is made and then supported with evidence from multiple studies",
        "Two opposing viewpoints are compared and then reconciled"
      ],
      correctAnswer: 2,
      explanation: "The passage begins with a central argument (claim) and then proceeds to support it with evidence drawn from multiple scientific studies and expert opinions. This is a claim-evidence organizational structure.",
      difficulty: "medium",
      topic: "Passage Structure",
      trapType: "wrong_assumption",
      timeEstimate: 60,
    },
    {
      section: "Reading",
      content: "According to paragraph 2, why do researchers believe that early intervention is more effective than later treatment?",
      options: [
        "Because younger patients have stronger immune systems",
        "Because the condition causes irreversible changes if left untreated for too long",
        "Because treatment costs increase significantly with time",
        "Because early intervention allows for more precise diagnosis"
      ],
      correctAnswer: 1,
      explanation: "The passage explicitly states in paragraph 2 that the condition becomes increasingly difficult to reverse the longer it progresses, making early intervention critical for successful outcomes.",
      difficulty: "medium",
      topic: "Detail Questions",
      trapType: "misread",
      timeEstimate: 70,
    },
    {
      section: "Reading",
      content: "The author's primary purpose in writing this passage is most likely to:",
      options: [
        "Persuade readers to adopt a specific course of action",
        "Entertain readers with an engaging narrative",
        "Inform readers about current research findings and their implications",
        "Argue against the prevailing scientific consensus"
      ],
      correctAnswer: 2,
      explanation: "The passage presents research findings objectively and explains their broader significance. The tone is informative and analytical rather than persuasive or narrative, indicating the author's primary goal is to educate readers about current research.",
      difficulty: "easy",
      topic: "Author's Purpose",
      trapType: "elimination_failure",
      timeEstimate: 50,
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
      explanation: "The professor uses the Industrial Revolution as a historical example to contextualize the economic theories being discussed in the lecture.",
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
      explanation: "Option B most effectively combines the two sentences by using a participial phrase to embed the first idea within the second, creating a more concise and flowing sentence.",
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

// Ensures every test's first section has at least 5 sample questions.
// Safe to call on an already-seeded database — only adds what is missing.
export async function ensureMinimumQuestions() {
  const allTests = await db.select().from(testTypes);
  if (allTests.length === 0) return;

  for (const testType of allTests) {
    const candidateQuestions = sampleQuestions[testType.slug] ?? [];
    // Group the seed questions by section
    const bySection: Record<string, typeof candidateQuestions> = {};
    for (const q of candidateQuestions) {
      if (!bySection[q.section]) bySection[q.section] = [];
      bySection[q.section].push(q);
    }

    for (const [section, pool] of Object.entries(bySection)) {
      const existing = await storage.getQuestionsByTestAndSection(testType.id, section);
      const need = Math.max(0, 5 - existing.length);
      if (need === 0) continue;

      // Add questions from the pool that aren't already stored (match by content)
      const existingContents = new Set(existing.map((q: { content: string }) => q.content));
      const toAdd = pool.filter(q => !existingContents.has(q.content)).slice(0, need);

      for (const q of toAdd) {
        await storage.createQuestion({ testTypeId: testType.id, ...q });
      }
      if (toAdd.length > 0) {
        console.log(`Added ${toAdd.length} questions to ${testType.name} / ${section} (now has ${existing.length + toAdd.length})`);
      }
    }
  }
}
