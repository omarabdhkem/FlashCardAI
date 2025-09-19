import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, index, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - from javascript_log_in_with_replit blueprint
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - from javascript_log_in_with_replit blueprint
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Study sets - collections of flashcards
export const studySets = pgTable("study_sets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  subject: text("subject"),
  isPublic: integer("is_public").default(0), // 0 = private, 1 = public
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual flashcards
export const flashcards = pgTable("flashcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studySetId: varchar("study_set_id").notNull().references(() => studySets.id),
  englishText: text("english_text").notNull(),
  arabicText: text("arabic_text").notNull(),
  imageUrl: text("image_url"),
  subject: text("subject"),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chat messages with AI
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  isArabic: integer("is_arabic").default(0), // 0 = English, 1 = Arabic
  createdAt: timestamp("created_at").defaultNow(),
});

// User study progress
export const studyProgress = pgTable("study_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  flashcardId: varchar("flashcard_id").notNull().references(() => flashcards.id),
  correctAnswers: integer("correct_answers").default(0),
  totalAttempts: integer("total_attempts").default(0),
  lastStudied: timestamp("last_studied").defaultNow(),
  nextReview: timestamp("next_review").defaultNow(),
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
