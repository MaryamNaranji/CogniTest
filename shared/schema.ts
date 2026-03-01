import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, boolean, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  password: text("password").notNull(),
  planName: text("plan_name"),
  subscriptionStatus: text("subscription_status").default("none"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  name: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const testTypes = pgTable("test_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  fullDescription: text("full_description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  sections: text("sections").array().notNull(),
  totalScore: text("total_score").notNull(),
  duration: text("duration").notNull(),
  questionCount: integer("question_count").notNull(),
});

export const insertTestTypeSchema = createInsertSchema(testTypes).omit({ id: true });
export type TestType = typeof testTypes.$inferSelect;
export type InsertTestType = z.infer<typeof insertTestTypeSchema>;

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  testTypeId: integer("test_type_id").notNull(),
  section: text("section").notNull(),
  content: text("content").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  correctAnswer: integer("correct_answer").notNull(),
  explanation: text("explanation").notNull(),
  difficulty: text("difficulty").notNull(),
  topic: text("topic").notNull(),
  trapType: text("trap_type"),
  timeEstimate: integer("time_estimate").notNull(),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true });
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

export const practiceSessions = pgTable("practice_sessions", {
  id: serial("id").primaryKey(),
  testTypeId: integer("test_type_id").notNull(),
  section: text("section").notNull(),
  mode: text("mode").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  completedQuestions: integer("completed_questions").notNull().default(0),
  correctAnswers: integer("correct_answers").notNull().default(0),
  score: real("score"),
  startedAt: timestamp("started_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  completedAt: timestamp("completed_at"),
  cognitiveProfile: jsonb("cognitive_profile").$type<Record<string, number>>(),
});

export const insertPracticeSessionSchema = createInsertSchema(practiceSessions).omit({ id: true, startedAt: true });
export type PracticeSession = typeof practiceSessions.$inferSelect;
export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;

export const sessionResponses = pgTable("session_responses", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  questionId: integer("question_id").notNull(),
  selectedAnswer: integer("selected_answer"),
  isCorrect: boolean("is_correct"),
  timeSpent: integer("time_spent"),
  errorSignature: jsonb("error_signature").$type<Record<string, number>>(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertSessionResponseSchema = createInsertSchema(sessionResponses).omit({ id: true, createdAt: true });
export type SessionResponse = typeof sessionResponses.$inferSelect;
export type InsertSessionResponse = z.infer<typeof insertSessionResponseSchema>;

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id"),
  email: text("email").notNull(),
  planName: text("plan_name").notNull(),
  amount: text("amount").notNull(),
  currency: text("currency").notNull().default("USD"),
  paypalOrderId: text("paypal_order_id").notNull(),
  status: text("status").notNull().default("completed"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({ id: true, createdAt: true });
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export const mockExams = pgTable("mock_exams", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  testTypeId: integer("test_type_id").notNull(),
  testSlug: text("test_slug").notNull(),
  status: text("status").notNull().default("in_progress"),
  currentSectionIndex: integer("current_section_index").notNull().default(0),
  totalQuestions: integer("total_questions").notNull(),
  totalCorrect: integer("total_correct").notNull().default(0),
  totalTimeUsed: integer("total_time_used").notNull().default(0),
  sectionResults: jsonb("section_results").$type<Array<{
    sectionName: string;
    correct: number;
    total: number;
    timeUsed: number;
  }>>().default([]),
  startedAt: timestamp("started_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  completedAt: timestamp("completed_at"),
});

export const insertMockExamSchema = createInsertSchema(mockExams).omit({ id: true, startedAt: true });
export type MockExam = typeof mockExams.$inferSelect;
export type InsertMockExam = z.infer<typeof insertMockExamSchema>;

export const mockExamResponses = pgTable("mock_exam_responses", {
  id: serial("id").primaryKey(),
  mockExamId: integer("mock_exam_id").notNull(),
  sectionIndex: integer("section_index").notNull(),
  sectionName: text("section_name").notNull(),
  questionId: integer("question_id").notNull(),
  selectedAnswer: integer("selected_answer"),
  isCorrect: boolean("is_correct"),
  timeSpent: integer("time_spent"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertMockExamResponseSchema = createInsertSchema(mockExamResponses).omit({ id: true, createdAt: true });
export type MockExamResponse = typeof mockExamResponses.$inferSelect;
export type InsertMockExamResponse = z.infer<typeof insertMockExamResponseSchema>;

export { conversations, messages } from "./models/chat";
