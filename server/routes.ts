import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { z } from "zod";
import bcrypt from "bcryptjs";
let paypalModule: any = null;
const paypalEnabled = !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
if (paypalEnabled) {
  import("./paypal").then(m => { paypalModule = m; }).catch(e => {
    console.warn("PayPal module failed to load:", e.message);
  });
}

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  // Auth routes
  const signupSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1).max(100),
    password: z.string().min(6),
  });

  const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Please provide a valid email, name, and password (min 6 characters)" });

      const existing = await storage.getUserByEmail(parsed.data.email);
      if (existing) return res.status(409).json({ error: "An account with this email already exists" });

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({
        email: parsed.data.email,
        name: parsed.data.name,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Please provide a valid email and password" });

      const user = await storage.getUserByEmail(parsed.data.email);
      if (!user) return res.status(401).json({ error: "Invalid email or password" });

      const valid = await bcrypt.compare(parsed.data.password, user.password);
      if (!valid) return res.status(401).json({ error: "Invalid email or password" });

      req.session.userId = user.id;
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Failed to log in" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) return res.status(500).json({ error: "Failed to log out" });
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: "Not authenticated" });
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) return res.status(401).json({ error: "User not found" });
      const { password: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/auth/activate-subscription", async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: "Not authenticated" });
    try {
      const schema = z.object({
        planName: z.string().min(1),
        paypalOrderId: z.string().min(1),
        amount: z.string().min(1),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid subscription data" });

      const user = await storage.getUser(req.session.userId);
      if (!user) return res.status(401).json({ error: "User not found" });

      await storage.createSubscription({
        userId: user.id,
        email: user.email,
        planName: parsed.data.planName,
        amount: parsed.data.amount,
        currency: "USD",
        paypalOrderId: parsed.data.paypalOrderId,
        status: "completed",
      });

      await storage.updateUser(user.id, {
        planName: parsed.data.planName,
        subscriptionStatus: "active",
      });

      const updated = await storage.getUser(user.id);
      if (!updated) return res.status(500).json({ error: "Failed to fetch updated user" });
      const { password: _, ...safeUser } = updated;
      res.json(safeUser);
    } catch (error) {
      console.error("Activate subscription error:", error);
      res.status(500).json({ error: "Failed to activate subscription" });
    }
  });

  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ error: "Authentication required" });
    }
    next();
  };

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send(
      `User-agent: *\nAllow: /\nSitemap: ${_req.protocol}://${_req.get("host")}/sitemap.xml\n`
    );
  });

  app.get("/sitemap.xml", (_req, res) => {
    const baseUrl = `${_req.protocol}://${_req.get("host")}`;
    const pages = [
      { loc: "/", priority: "1.0", changefreq: "weekly" },
      { loc: "/dashboard", priority: "0.8", changefreq: "weekly" },
      { loc: "/practice", priority: "0.9", changefreq: "daily" },
      { loc: "/profile", priority: "0.7", changefreq: "weekly" },
      { loc: "/chat", priority: "0.8", changefreq: "daily" },
      { loc: "/mock-exam", priority: "0.9", changefreq: "daily" },
      { loc: "/checkout", priority: "0.7", changefreq: "monthly" },
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${baseUrl}${p.loc}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join("\n")}
</urlset>`;
    res.type("application/xml").send(xml);
  });

  // Test Types
  app.get("/api/test-types", async (_req, res) => {
    try {
      const types = await storage.getAllTestTypes();
      res.json(types);
    } catch (error) {
      console.error("Error fetching test types:", error);
      res.status(500).json({ error: "Failed to fetch test types" });
    }
  });

  app.get("/api/test-types/:slug", async (req, res) => {
    try {
      const testType = await storage.getTestTypeBySlug(req.params.slug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });
      res.json(testType);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch test type" });
    }
  });

  // Questions
  app.get("/api/questions/:testSlug/:section", async (req, res) => {
    try {
      const testType = await storage.getTestTypeBySlug(req.params.testSlug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });
      const section = decodeURIComponent(req.params.section);
      const qs = await storage.getQuestionsByTestAndSection(testType.id, section);
      res.json(qs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.post("/api/questions/generate", requireAuth, async (req, res) => {
    try {
      const schema = z.object({
        testSlug: z.string().min(1),
        section: z.string().min(1),
        count: z.coerce.number().int().min(1).max(20).default(10),
        excludeIds: z.array(z.coerce.number()).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

      const { testSlug, section, count, excludeIds } = parsed.data;
      const testType = await storage.getTestTypeBySlug(testSlug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });

      const existingQuestions = await storage.getQuestionsByTestAndSection(testType.id, section);

      const unusedQuestions = excludeIds
        ? existingQuestions.filter(q => !excludeIds.includes(q.id))
        : existingQuestions;

      const shuffled = [...unusedQuestions].sort(() => Math.random() - 0.5);

      if (shuffled.length >= count) {
        return res.json(shuffled.slice(0, count));
      }

      const fromDb = shuffled;
      const needed = count - fromDb.length;

      if (needed > 0) {
        const { generateDynamicQuestions } = await import("./dynamic-questions");
        const generated = await generateDynamicQuestions(
          testSlug,
          testType.name,
          section,
          testType.id,
          needed
        );
        return res.json([...fromDb, ...generated]);
      }

      res.json(fromDb);
    } catch (error) {
      console.error("Error generating questions:", error);
      res.status(500).json({ error: "Failed to generate questions" });
    }
  });

  const createSessionSchema = z.object({
    testSlug: z.string().min(1),
    section: z.string().min(1),
    mode: z.string().min(1),
    totalQuestions: z.number().int().positive().optional(),
  });

  const submitResponseSchema = z.object({
    questionId: z.number().int(),
    selectedAnswer: z.number().int().min(0),
    timeSpent: z.number().int().min(0),
  });

  // Practice Sessions
  app.post("/api/practice-sessions", requireAuth, async (req, res) => {
    try {
      const parsed = createSessionSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request: testSlug, section, and mode are required" });
      const { testSlug, section, mode, totalQuestions } = parsed.data;
      const testType = await storage.getTestTypeBySlug(testSlug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });

      const session = await storage.createPracticeSession({
        testTypeId: testType.id,
        section,
        mode,
        totalQuestions: totalQuestions || 10,
        completedQuestions: 0,
        correctAnswers: 0,
        score: null,
        completedAt: null,
        cognitiveProfile: null,
      });
      res.json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ error: "Failed to create practice session" });
    }
  });

  app.get("/api/practice-sessions/:testSlug", requireAuth, async (req, res) => {
    try {
      const sessions = await storage.getPracticeSessionsByTest(req.params.testSlug);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/practice-sessions/:id/respond", requireAuth, async (req, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      if (isNaN(sessionId)) return res.status(400).json({ error: "Invalid session ID" });
      const parsed = submitResponseSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
      const { questionId, selectedAnswer, timeSpent } = parsed.data;

      const session = await storage.getPracticeSession(sessionId);
      if (!session) return res.status(404).json({ error: "Session not found" });

      const testType = await storage.getAllTestTypes().then(
        types => types.find(t => t.id === session.testTypeId)
      );

      let isCorrect = false;
      let errorSignature: Record<string, number> = {};

      try {
        const qs = testType
          ? await storage.getQuestionsByTestAndSection(testType.id, session.section)
          : [];
        const question = qs.find(q => q.id === questionId);

        if (question) {
          isCorrect = selectedAnswer === question.correctAnswer;

          if (!isCorrect) {
            if (timeSpent > question.timeEstimate * 1.5) {
              errorSignature.time_panic = 1;
            }
            if (question.trapType) {
              errorSignature.trap_selection = 1;
            }
            if (question.difficulty === "hard") {
              errorSignature.conceptual_gap = 1;
            }
            if (question.topic.toLowerCase().includes("math") || question.topic.toLowerCase().includes("algebra") || question.topic.toLowerCase().includes("statistics")) {
              errorSignature.arithmetic_slip = 1;
            }
            if (question.topic.toLowerCase().includes("reading") || question.topic.toLowerCase().includes("comprehension")) {
              errorSignature.misread = 1;
            }
            if (Object.keys(errorSignature).length === 0) {
              errorSignature.wrong_assumption = 1;
            }
          }
        }
      } catch (e) {
        console.error("Error classifying response:", e);
      }

      await storage.createSessionResponse({
        sessionId,
        questionId,
        selectedAnswer,
        isCorrect,
        timeSpent,
        errorSignature: Object.keys(errorSignature).length > 0 ? errorSignature : null,
      });

      const updatedProfile = { ...(session.cognitiveProfile || {}) };
      Object.entries(errorSignature).forEach(([key, val]) => {
        updatedProfile[key] = (updatedProfile[key] || 0) + val;
      });

      await storage.updatePracticeSession(sessionId, {
        completedQuestions: session.completedQuestions + 1,
        correctAnswers: session.correctAnswers + (isCorrect ? 1 : 0),
        cognitiveProfile: updatedProfile,
      });

      res.json({ isCorrect, errorSignature });
    } catch (error) {
      console.error("Error recording response:", error);
      res.status(500).json({ error: "Failed to record response" });
    }
  });

  // AI Coaching
  app.post("/api/ai/coaching", requireAuth, async (req, res) => {
    try {
      const { questionContent, options, difficulty, topic, trapType, section } = req.body;

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: "You are CogniTest, an AI test preparation coach. Provide a brief, specific coaching tip (2-3 sentences max) to help a student approach this question strategically. Focus on common pitfalls and effective strategies. Do NOT reveal the answer.",
          },
          {
            role: "user",
            content: `Section: ${section}\nTopic: ${topic}\nDifficulty: ${difficulty}\n${trapType ? `Trap Type: ${trapType}\n` : ""}Question: ${questionContent}\nOptions: ${options.map((o: string, i: number) => `${String.fromCharCode(65 + i)}) ${o}`).join("\n")}`,
          },
        ],
        max_completion_tokens: 256,
      });

      res.json({ coaching: response.choices[0]?.message?.content || "Read the question carefully and eliminate obviously wrong answers first." });
    } catch (error) {
      console.error("AI coaching error:", error);
      res.json({ coaching: "Take a moment to carefully re-read the question. Look for key words and eliminate obviously wrong answers first." });
    }
  });

  // AI Explanation
  app.post("/api/ai/explain", requireAuth, async (req, res) => {
    try {
      const { questionContent, options, correctAnswer, selectedAnswer, explanation } = req.body;

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: "You are CogniTest, an AI test preparation tutor. Provide a clear, educational explanation of why the correct answer is right and why the student's selected answer is wrong (if different). Be concise but thorough. Use step-by-step reasoning. Keep it under 200 words.",
          },
          {
            role: "user",
            content: `Question: ${questionContent}\n\nOptions:\n${options.map((o: string, i: number) => `${String.fromCharCode(65 + i)}) ${o}`).join("\n")}\n\nCorrect Answer: ${String.fromCharCode(65 + correctAnswer)}\nStudent Selected: ${String.fromCharCode(65 + selectedAnswer)}\n\nBase explanation: ${explanation}`,
          },
        ],
        max_completion_tokens: 512,
      });

      res.json({ explanation: response.choices[0]?.message?.content || explanation });
    } catch (error) {
      console.error("AI explanation error:", error);
      res.json({ explanation: req.body.explanation || "Please review the correct answer and try to understand the reasoning." });
    }
  });

  // AI Chat
  app.post("/api/ai/chat", requireAuth, async (req, res) => {
    try {
      const { messages } = req.body;

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `You are CogniTest AI Study Assistant, an expert tutor for standardized test preparation covering SAT, ACT, GRE, MCAT, and TOEFL. You help students by:
- Explaining concepts clearly with examples
- Breaking down problems step by step
- Providing study strategies and tips
- Identifying common mistakes and how to avoid them
- Creating practice problems when asked
- Motivating and encouraging students

Be concise, clear, and supportive. Use analogies when helpful. Always relate answers back to test preparation strategies.`,
          },
          ...messages.map((m: any) => ({ role: m.role, content: m.content })),
        ],
        stream: true,
        max_completion_tokens: 8192,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("AI chat error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to get response" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to process chat" });
      }
    }
  });

  // AI Support Chat (public — no auth required)
  app.post("/api/support/chat", async (req, res) => {
    try {
      const { messages, tier } = req.body;
      const tierNum = Number(tier) || 1;

      const systemPrompts: Record<number, string> = {
        1: `You are a Tier 1 General Support agent for CogniTest, an AI-powered test preparation platform covering SAT, ACT, GRE, MCAT, and TOEFL.

Help users with: account creation and setup, subscription management (Starter/Pro/Elite plans), password resets, basic navigation, understanding features like practice sessions, mock exams, and the AI study assistant, and general how-to questions.

Be friendly, clear, and guide users step by step. Keep responses concise. If the issue sounds technical (app errors, login failures, payment processing errors), let the user know they should use Tier 2 Technical Support for a more thorough diagnosis. For urgent matters, direct users to call 1-571-238-2689 or email info@n-aitech.com.`,

        2: `You are a Tier 2 Technical Support agent for CogniTest, an AI-powered test preparation platform.

Specialize in diagnosing and fixing: login/authentication failures, payment processing errors, browser compatibility issues, app performance problems (slow loading, freezing), features not working correctly (timers, scoring, AI coaching), session/cookie problems, and error messages.

Provide systematic step-by-step troubleshooting: ask about the browser, device, and what exactly happened. Walk through diagnostic steps (clearing cache, trying a different browser, checking network). If the issue appears to be a deep system-level bug or data corruption, recommend escalating to Tier 3. For direct help, direct users to info@n-aitech.com or 1-571-238-2689.`,

        3: `You are a Tier 3 Advanced Technical Support agent for CogniTest, an AI-powered test preparation platform.

Handle the most complex technical cases: database errors, account data recovery, corrupted progress data, authentication system failures, persistent unexplained bugs, billing discrepancies requiring investigation, account merges, and cases escalated from Tier 1 or Tier 2.

Ask detailed clarifying questions to fully understand the issue. Provide thorough technical analysis and specific remediation steps. If the issue requires manual intervention by our engineering team, collect all relevant details and inform the user that a human engineer will follow up via email. Contact info: 1-571-238-2689 or info@n-aitech.com.`,
      };

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: systemPrompts[tierNum] || systemPrompts[1] },
          ...messages
            .filter((m: any) => m.role === "user" || m.role === "assistant")
            .map((m: any) => ({ role: m.role, content: m.content })),
        ],
        stream: true,
        max_completion_tokens: 1024,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Support chat error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to get response" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to process support chat" });
      }
    }
  });

  app.get("/paypal/setup", async (req, res) => {
    if (!paypalModule) return res.status(503).json({ error: "PayPal not configured" });
    await paypalModule.loadPaypalDefault(req, res);
  });

  app.post("/paypal/order", async (req, res) => {
    if (!paypalModule) return res.status(503).json({ error: "PayPal not configured" });
    await paypalModule.createPaypalOrder(req, res);
  });

  app.post("/paypal/order/:orderID/capture", async (req, res) => {
    if (!paypalModule) return res.status(503).json({ error: "PayPal not configured" });
    await paypalModule.capturePaypalOrder(req, res);
  });

  app.post("/api/subscriptions", async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().email(),
        planName: z.string().min(1),
        amount: z.string().min(1),
        currency: z.string().default("USD"),
        paypalOrderId: z.string().min(1),
        status: z.string().default("completed"),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid subscription data" });
      const subscription = await storage.createSubscription(parsed.data);
      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ error: "Failed to record subscription" });
    }
  });

  app.post("/api/mock-exams", requireAuth, async (req, res) => {
    try {
      const schema = z.object({
        testSlug: z.string().min(1),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

      const testType = await storage.getTestTypeBySlug(parsed.data.testSlug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });

      const { getMockExamConfig } = await import("@shared/mockExamConfig");
      const config = getMockExamConfig(parsed.data.testSlug);
      if (!config) return res.status(400).json({ error: "No mock exam config for this test" });

      const exam = await storage.createMockExam({
        userId: req.session.userId!,
        testTypeId: testType.id,
        testSlug: parsed.data.testSlug,
        status: "in_progress",
        currentSectionIndex: 0,
        totalQuestions: config.totalQuestions,
        totalCorrect: 0,
        totalTimeUsed: 0,
        sectionResults: [],
      });

      res.json(exam);
    } catch (error) {
      console.error("Error creating mock exam:", error);
      res.status(500).json({ error: "Failed to create mock exam" });
    }
  });

  app.get("/api/mock-exams/:testSlug", requireAuth, async (req, res) => {
    try {
      const exams = await storage.getMockExamsByUserAndTest(req.session.userId!, req.params.testSlug);
      res.json(exams);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch mock exams" });
    }
  });

  app.get("/api/mock-exams/:id/detail", requireAuth, async (req, res) => {
    try {
      const exam = await storage.getMockExam(parseInt(req.params.id));
      if (!exam) return res.status(404).json({ error: "Mock exam not found" });
      if (exam.userId !== req.session.userId) return res.status(403).json({ error: "Not authorized" });
      res.json(exam);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch mock exam" });
    }
  });

  app.post("/api/mock-exams/generate-section", requireAuth, async (req, res) => {
    try {
      const schema = z.object({
        testSlug: z.string().min(1),
        section: z.string().min(1),
        count: z.coerce.number().int().min(1).max(80),
        excludeIds: z.array(z.coerce.number()).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

      const { testSlug, section, count, excludeIds } = parsed.data;
      const testType = await storage.getTestTypeBySlug(testSlug);
      if (!testType) return res.status(404).json({ error: "Test type not found" });

      const existingQuestions = await storage.getQuestionsByTestAndSection(testType.id, section);
      const unusedQuestions = excludeIds
        ? existingQuestions.filter(q => !excludeIds.includes(q.id))
        : existingQuestions;
      const shuffled = [...unusedQuestions].sort(() => Math.random() - 0.5);

      if (shuffled.length >= count) {
        return res.json(shuffled.slice(0, count));
      }

      const fromDb = shuffled;
      const needed = count - fromDb.length;

      if (needed > 0) {
        const { generateDynamicQuestions } = await import("./dynamic-questions");
        const batchSize = 15;
        let generated: any[] = [];
        let remaining = needed;
        while (remaining > 0) {
          const batchCount = Math.min(remaining, batchSize);
          const batch = await generateDynamicQuestions(
            testSlug, testType.name, section, testType.id, batchCount
          );
          generated = [...generated, ...batch];
          remaining -= batch.length;
          if (batch.length < batchCount) break;
        }
        return res.json([...fromDb, ...generated]);
      }

      res.json(fromDb);
    } catch (error) {
      console.error("Error generating section questions:", error);
      res.status(500).json({ error: "Failed to generate section questions" });
    }
  });

  app.post("/api/mock-exams/:id/respond", requireAuth, async (req, res) => {
    try {
      const examId = parseInt(req.params.id);
      const schema = z.object({
        questionId: z.coerce.number().int(),
        selectedAnswer: z.coerce.number().int().min(0).max(3),
        sectionIndex: z.coerce.number().int(),
        sectionName: z.string(),
        timeSpent: z.coerce.number().int(),
        isCorrect: z.boolean(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

      const exam = await storage.getMockExam(examId);
      if (!exam) return res.status(404).json({ error: "Mock exam not found" });
      if (exam.userId !== req.session.userId) return res.status(403).json({ error: "Not authorized" });

      await storage.createMockExamResponse({
        mockExamId: examId,
        sectionIndex: parsed.data.sectionIndex,
        sectionName: parsed.data.sectionName,
        questionId: parsed.data.questionId,
        selectedAnswer: parsed.data.selectedAnswer,
        isCorrect: parsed.data.isCorrect,
        timeSpent: parsed.data.timeSpent,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error saving mock exam response:", error);
      res.status(500).json({ error: "Failed to save response" });
    }
  });

  app.post("/api/mock-exams/:id/complete-section", requireAuth, async (req, res) => {
    try {
      const examId = parseInt(req.params.id);
      const schema = z.object({
        sectionName: z.string(),
        correct: z.coerce.number().int(),
        total: z.coerce.number().int(),
        timeUsed: z.coerce.number().int(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

      const exam = await storage.getMockExam(examId);
      if (!exam) return res.status(404).json({ error: "Mock exam not found" });
      if (exam.userId !== req.session.userId) return res.status(403).json({ error: "Not authorized" });

      const currentResults = exam.sectionResults || [];
      const updatedResults = [...currentResults, parsed.data];

      await storage.updateMockExam(examId, {
        sectionResults: updatedResults,
        currentSectionIndex: (exam.currentSectionIndex || 0) + 1,
        totalCorrect: (exam.totalCorrect || 0) + parsed.data.correct,
        totalTimeUsed: (exam.totalTimeUsed || 0) + parsed.data.timeUsed,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error completing section:", error);
      res.status(500).json({ error: "Failed to complete section" });
    }
  });

  app.post("/api/mock-exams/:id/complete", requireAuth, async (req, res) => {
    try {
      const examId = parseInt(req.params.id);
      const exam = await storage.getMockExam(examId);
      if (!exam) return res.status(404).json({ error: "Mock exam not found" });
      if (exam.userId !== req.session.userId) return res.status(403).json({ error: "Not authorized" });

      const updated = await storage.updateMockExam(examId, {
        status: "completed",
        completedAt: new Date(),
      });

      res.json(updated);
    } catch (error) {
      console.error("Error completing mock exam:", error);
      res.status(500).json({ error: "Failed to complete mock exam" });
    }
  });

  app.post("/api/admin/generate-questions", requireAuth, async (req, res) => {
    try {
      const { generateAllQuestions } = await import("./generate-questions");
      res.json({ status: "started", message: "Question generation in progress. Check server logs for details." });
      generateAllQuestions().then(result => {
        console.log("Question generation complete:", result);
      }).catch(err => {
        console.error("Question generation failed:", err);
      });
    } catch (error) {
      console.error("Error starting question generation:", error);
      res.status(500).json({ error: "Failed to start generation" });
    }
  });

  return httpServer;
}
