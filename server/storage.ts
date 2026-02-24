import { db } from "./db";
import { eq, and } from "drizzle-orm";
import {
  users, testTypes, questions, practiceSessions, sessionResponses, subscriptions,
  type User, type InsertUser,
  type TestType, type InsertTestType,
  type Question, type InsertQuestion,
  type PracticeSession, type InsertPracticeSession,
  type SessionResponse, type InsertSessionResponse,
  type Subscription, type InsertSubscription,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getAllTestTypes(): Promise<TestType[]>;
  getTestTypeBySlug(slug: string): Promise<TestType | undefined>;
  createTestType(testType: InsertTestType): Promise<TestType>;
  getQuestionsByTestAndSection(testTypeId: number, section: string): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession>;
  getPracticeSession(id: number): Promise<PracticeSession | undefined>;
  updatePracticeSession(id: number, data: Partial<PracticeSession>): Promise<PracticeSession | undefined>;
  getPracticeSessionsByTest(testSlug: string): Promise<PracticeSession[]>;
  createSessionResponse(response: InsertSessionResponse): Promise<SessionResponse>;
  createSubscription(sub: InsertSubscription): Promise<Subscription>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllTestTypes(): Promise<TestType[]> {
    return db.select().from(testTypes);
  }

  async getTestTypeBySlug(slug: string): Promise<TestType | undefined> {
    const [testType] = await db.select().from(testTypes).where(eq(testTypes.slug, slug));
    return testType;
  }

  async createTestType(testType: InsertTestType): Promise<TestType> {
    const [created] = await db.insert(testTypes).values(testType).returning();
    return created;
  }

  async getQuestionsByTestAndSection(testTypeId: number, section: string): Promise<Question[]> {
    return db.select().from(questions).where(
      and(eq(questions.testTypeId, testTypeId), eq(questions.section, section))
    );
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [created] = await db.insert(questions).values(question).returning();
    return created;
  }

  async createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession> {
    const [created] = await db.insert(practiceSessions).values(session).returning();
    return created;
  }

  async getPracticeSession(id: number): Promise<PracticeSession | undefined> {
    const [session] = await db.select().from(practiceSessions).where(eq(practiceSessions.id, id));
    return session;
  }

  async updatePracticeSession(id: number, data: Partial<PracticeSession>): Promise<PracticeSession | undefined> {
    const [updated] = await db.update(practiceSessions).set(data).where(eq(practiceSessions.id, id)).returning();
    return updated;
  }

  async getPracticeSessionsByTest(testSlug: string): Promise<PracticeSession[]> {
    const testType = await this.getTestTypeBySlug(testSlug);
    if (!testType) return [];
    return db.select().from(practiceSessions).where(eq(practiceSessions.testTypeId, testType.id));
  }

  async createSessionResponse(response: InsertSessionResponse): Promise<SessionResponse> {
    const [created] = await db.insert(sessionResponses).values(response).returning();
    return created;
  }

  async createSubscription(sub: InsertSubscription): Promise<Subscription> {
    const [created] = await db.insert(subscriptions).values(sub).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
