import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from 'multer';
import { storage } from "./storage";
import { supabaseStorage } from "./supabaseStorage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateFlashcardsFromText, chatWithAI, analyzeImageForFlashcards } from "./gemini";
import { insertStudySetSchema, insertFlashcardSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from 'zod';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
// تم تعطيل استخدام Neon بسبب مشاكل المصادقة
// import { pool } from './db';


// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication from javascript_log_in_with_replit blueprint
  await setupAuth(app);

  // Auth routes from javascript_log_in_with_replit blueprint
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Study Sets API
  app.get('/api/study-sets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const studySets = await storage.getStudySetsByUser(userId);
      res.json(studySets);
    } catch (error) {
      console.error('Error fetching study sets:', error);
      res.status(500).json({ message: 'Failed to fetch study sets' });
    }
  });

  app.get('/api/study-sets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const studySetWithCards = await storage.getStudySetWithFlashcards(id);
      if (!studySetWithCards) {
        return res.status(404).json({ message: 'Study set not found' });
      }
      res.json(studySetWithCards);
    } catch (error) {
      console.error('Error fetching study set:', error);
      res.status(500).json({ message: 'Failed to fetch study set' });
    }
  });

  // PDF Upload and Processing API
  app.post('/api/upload-pdf', isAuthenticated, upload.single('pdf'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ message: 'No PDF file provided' });
      }

      // Extract text from PDF
      const pdfParse = (await import('pdf-parse')).default;
      const pdfData = await pdfParse(file.buffer);
      const extractedText = pdfData.text;

      if (!extractedText || extractedText.trim().length < 100) {
        return res.status(400).json({ message: 'PDF contains insufficient text for flashcard generation' });
      }

      // Generate flashcards using Gemini AI
      const flashcardPairs = await generateFlashcardsFromText({
        text: extractedText,
        subject: req.body.subject || 'General Study'
      });

      if (flashcardPairs.length === 0) {
        return res.status(400).json({ message: 'Could not generate flashcards from this content' });
      }

      // Create study set
      const studySetData = insertStudySetSchema.parse({
        userId,
        title: req.body.title || file.originalname.replace('.pdf', ''),
        description: `Generated from ${file.originalname}`,
        subject: req.body.subject || 'General Study'
      });

      const studySet = await storage.createStudySet(studySetData);

      // Create flashcards
      const flashcardsData = flashcardPairs.map(pair =>
        insertFlashcardSchema.parse({
          studySetId: studySet.id,
          englishText: pair.english,
          arabicText: pair.arabic,
          subject: pair.subject || studySet.subject
        })
      );

      const flashcards = await storage.createFlashcards(flashcardsData);

      res.json({
        studySet,
        flashcards,
        message: `Successfully generated ${flashcards.length} flashcards`
      });

    } catch (error) {
      console.error('Error processing PDF:', error);
      res.status(500).json({ message: 'Failed to process PDF and generate flashcards' });
    }
  });

  // Chat API with Gemini
  app.post('/api/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, context } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: 'Message is required' });
      }

      // Detect if message is Arabic
      const isArabic = /[\u0600-\u06FF]/.test(message);

      // Save user message
      const userMessageData = insertChatMessageSchema.parse({
        userId,
        role: 'user',
        content: message,
        isArabic: isArabic ? 1 : 0
      });
      await storage.saveChatMessage(userMessageData);

      // Get AI response
      const aiResponse = await chatWithAI(message, context);

      // Save AI response
      const aiMessageData = insertChatMessageSchema.parse({
        userId,
        role: 'assistant',
        content: aiResponse,
        isArabic: isArabic ? 1 : 0
      });
      const savedAiMessage = await storage.saveChatMessage(aiMessageData);

      res.json({
        response: aiResponse,
        messageId: savedAiMessage.id
      });

    } catch (error) {
      console.error('Error in chat:', error);
      res.status(500).json({ message: 'Failed to process chat message' });
    }
  });

  // Get chat history
  app.get('/api/chat/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      const chatHistory = await storage.getChatHistory(userId, limit);
      res.json(chatHistory);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ message: 'Failed to fetch chat history' });
    }
  });

  // Flashcards by study set
  app.get('/api/flashcards/:studySetId', isAuthenticated, async (req: any, res) => {
    try {
      const { studySetId } = req.params;
      const flashcards = await storage.getFlashcardsByStudySet(studySetId);
      res.json(flashcards);
    } catch (error) {
      console.error('Error fetching flashcards:', error);
      res.status(500).json({ message: 'Failed to fetch flashcards' });
    }
  });

  // استخدام session بدون PG store مؤقتاً لتجنب مشاكل المصادقة
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'dev-secret-key-change-in-production',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      }
    })
  );

  const httpServer = createServer(app);
  return httpServer;
}