import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { z } from "zod";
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
  app.post("/api/practice-sessions", async (req, res) => {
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

  app.get("/api/practice-sessions/:testSlug", async (req, res) => {
    try {
      const sessions = await storage.getPracticeSessionsByTest(req.params.testSlug);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/practice-sessions/:id/respond", async (req, res) => {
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
  app.post("/api/ai/coaching", async (req, res) => {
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
  app.post("/api/ai/explain", async (req, res) => {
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
  app.post("/api/ai/chat", async (req, res) => {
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

  return httpServer;
}
