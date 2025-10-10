import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User storage table
export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Study sets - collections of flashcards
export const studySets = sqliteTable("study_sets", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  subject: text("subject"),
  isPublic: integer("is_public").default(0), // 0 = private, 1 = public
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Individual flashcards
export const flashcards = sqliteTable("flashcards", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  studySetId: text("study_set_id").notNull().references(() => studySets.id),
  englishText: text("english_text").notNull(),
  arabicText: text("arabic_text").notNull(),
  imageUrl: text("image_url"),
  subject: text("subject"),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Chat messages with AI
export const chatMessages = sqliteTable("chat_messages", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  isArabic: integer("is_arabic").default(0), // 0 = English, 1 = Arabic
  createdAt: integer("created_at", { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// User study progress
export const studyProgress = sqliteTable("study_progress", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  flashcardId: text("flashcard_id").notNull().references(() => flashcards.id),
  correctAnswers: integer("correct_answers").default(0),
  totalAttempts: integer("total_attempts").default(0),
  lastStudied: integer("last_studied", { mode: 'timestamp' }).$defaultFn(() => new Date()),
  nextReview: integer("next_review", { mode: 'timestamp' }).$defaultFn(() => new Date()),
  difficulty: integer("difficulty").default(1), // Spaced repetition difficulty
});

// Relations - from javascript_database blueprint
export const usersRelations = relations(users, ({ many }) => ({
  studySets: many(studySets),
  chatMessages: many(chatMessages),
  studyProgress: many(studyProgress),
}));

export const studySetsRelations = relations(studySets, ({ one, many }) => ({
  user: one(users, {
    fields: [studySets.userId],
    references: [users.id],
  }),
  flashcards: many(flashcards),
}));

export const flashcardsRelations = relations(flashcards, ({ one, many }) => ({
  studySet: one(studySets, {
    fields: [flashcards.studySetId],
    references: [studySets.id],
  }),
  studyProgress: many(studyProgress),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const studyProgressRelations = relations(studyProgress, ({ one }) => ({
  user: one(users, {
    fields: [studyProgress.userId],
    references: [users.id],
  }),
  flashcard: one(flashcards, {
    fields: [studyProgress.flashcardId],
    references: [flashcards.id],
  }),
}));

// Zod schemas
export const upsertUserSchema = createInsertSchema(users);
export const insertStudySetSchema = createInsertSchema(studySets).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFlashcardSchema = createInsertSchema(flashcards).omit({ id: true, createdAt: true, updatedAt: true });
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export const insertStudyProgressSchema = createInsertSchema(studyProgress).omit({ id: true });

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type InsertStudySet = z.infer<typeof insertStudySetSchema>;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type InsertStudyProgress = z.infer<typeof insertStudyProgressSchema>;

export type User = typeof users.$inferSelect;
export type StudySet = typeof studySets.$inferSelect;
export type Flashcard = typeof flashcards.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type StudyProgress = typeof studyProgress.$inferSelect;
