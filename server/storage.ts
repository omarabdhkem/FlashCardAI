import {
  users,
  studySets, 
  flashcards,
  chatMessages,
  studyProgress,
  type User,
  type UpsertUser,
  type StudySet,
  type Flashcard,
  type InsertStudySet,
  type InsertFlashcard,
  type InsertChatMessage,
  type InsertStudyProgress,
  type ChatMessage,
  type StudyProgress
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Study set operations
  createStudySet(studySet: InsertStudySet): Promise<StudySet>;
  getStudySetsByUser(userId: string): Promise<StudySet[]>;
  getStudySetWithFlashcards(studySetId: string): Promise<(StudySet & { flashcards: Flashcard[] }) | undefined>;
  
  // Flashcard operations
  createFlashcards(flashcardData: InsertFlashcard[]): Promise<Flashcard[]>;
  getFlashcardsByStudySet(studySetId: string): Promise<Flashcard[]>;
  
  // Chat operations
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatHistory(userId: string, limit?: number): Promise<ChatMessage[]>;
  
  // Study progress operations
  updateStudyProgress(progress: InsertStudyProgress): Promise<StudyProgress>;
  getStudyProgress(userId: string, flashcardId: string): Promise<StudyProgress | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Study set operations
  async createStudySet(studySet: InsertStudySet): Promise<StudySet> {
    const [newStudySet] = await db
      .insert(studySets)
      .values(studySet)
      .returning();
    return newStudySet;
  }

  async getStudySetsByUser(userId: string): Promise<StudySet[]> {
    return await db
      .select()
      .from(studySets)
      .where(eq(studySets.userId, userId))
      .orderBy(desc(studySets.updatedAt));
  }

  async getStudySetWithFlashcards(studySetId: string): Promise<(StudySet & { flashcards: Flashcard[] }) | undefined> {
    const studySet = await db.query.studySets.findFirst({
      where: eq(studySets.id, studySetId),
      with: {
        flashcards: true
      }
    });
    return studySet;
  }

  // Flashcard operations
  async createFlashcards(flashcardData: InsertFlashcard[]): Promise<Flashcard[]> {
    const newFlashcards = await db
      .insert(flashcards)
      .values(flashcardData)
      .returning();
    return newFlashcards;
  }

  async getFlashcardsByStudySet(studySetId: string): Promise<Flashcard[]> {
    return await db
      .select()
      .from(flashcards)
      .where(eq(flashcards.studySetId, studySetId))
      .orderBy(desc(flashcards.createdAt));
  }

  // Chat operations
  async saveChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getChatHistory(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  // Study progress operations
  async updateStudyProgress(progress: InsertStudyProgress): Promise<StudyProgress> {
    const [updatedProgress] = await db
      .insert(studyProgress)
      .values(progress)
      .onConflictDoUpdate({
        target: [studyProgress.userId, studyProgress.flashcardId],
        set: progress
      })
      .returning();
    return updatedProgress;
  }

  async getStudyProgress(userId: string, flashcardId: string): Promise<StudyProgress | undefined> {
    const [progress] = await db
      .select()
      .from(studyProgress)
      .where(and(
        eq(studyProgress.userId, userId),
        eq(studyProgress.flashcardId, flashcardId)
      ));
    return progress;
  }
}

export const storage = new DatabaseStorage();
