import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCardSchema, insertCardPageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Cards API endpoints
  app.get("/api/cards/:pageId", async (req: Request, res: Response) => {
    try {
      const pageId = parseInt(req.params.pageId);
      if (isNaN(pageId)) {
        return res.status(400).json({ message: "Invalid page ID" });
      }
      
      const cards = await storage.getCards(pageId);
      return res.json(cards);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch cards" });
    }
  });

  app.post("/api/cards", async (req: Request, res: Response) => {
    try {
      const validation = insertCardSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid card data", errors: validation.error.format() });
      }
      
      const card = await storage.createCard(validation.data);
      return res.status(201).json(card);
    } catch (error) {
      return res.status(500).json({ message: "Failed to create card" });
    }
  });

  app.put("/api/cards/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid card ID" });
      }
      
      const contentSchema = z.object({
        content: z.string()
      });
      
      const validation = contentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid content data" });
      }
      
      const updatedCard = await storage.updateCard(id, validation.data.content);
      
      if (!updatedCard) {
        return res.status(404).json({ message: "Card not found" });
      }
      
      return res.json(updatedCard);
    } catch (error) {
      return res.status(500).json({ message: "Failed to update card" });
    }
  });

  // Card Pages API endpoints
  app.get("/api/card-pages", async (_req: Request, res: Response) => {
    try {
      const pages = await storage.getCardPages();
      return res.json(pages);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch card pages" });
    }
  });

  app.get("/api/card-pages/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid page ID" });
      }
      
      const page = await storage.getCardPage(id);
      
      if (!page) {
        return res.status(404).json({ message: "Card page not found" });
      }
      
      return res.json(page);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch card page" });
    }
  });

  app.post("/api/card-pages", async (req: Request, res: Response) => {
    try {
      const validation = insertCardPageSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid card page data", errors: validation.error.format() });
      }
      
      const page = await storage.createCardPage(validation.data);
      return res.status(201).json(page);
    } catch (error) {
      return res.status(500).json({ message: "Failed to create card page" });
    }
  });

  app.put("/api/card-pages/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid page ID" });
      }
      
      // Create a partial schema for update
      const updatePageSchema = insertCardPageSchema.partial();
      
      const validation = updatePageSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid card page data", errors: validation.error.format() });
      }
      
      const updatedPage = await storage.updateCardPage(id, validation.data);
      
      if (!updatedPage) {
        return res.status(404).json({ message: "Card page not found" });
      }
      
      return res.json(updatedPage);
    } catch (error) {
      return res.status(500).json({ message: "Failed to update card page" });
    }
  });

  // Document parser API endpoint
  app.post("/api/parse-document", async (req: Request, res: Response) => {
    try {
      // This is a simplified version for parsing text content
      // In a real implementation, this would handle different document types
      const contentSchema = z.object({
        content: z.string(),
        layout: z.enum(['2x4', '2x3']).optional(),
        fontSize: z.enum(['text-xs', 'text-sm', 'text-base']).optional()
      });
      
      const validation = contentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid content" });
      }
      
      console.log("Received text content for parsing:", req.body.content.substring(0, 50) + "...");
      console.log(`Using layout: ${req.body.layout || '2x4'}, font size: ${req.body.fontSize || 'text-sm'}`);
      
      const content = validation.data.content.trim();
      
      // Determine card count based on layout
      const layout = validation.data.layout || '2x4';
      const fontSize = validation.data.fontSize || 'text-sm';
      const CARDS_PER_PAGE = layout === '2x4' ? 8 : 6;
      
      // Calculate the approximate characters per card based on layout and font size
      // Base character limits for medium font (text-sm) - increased for portrait mode
      let baseCharsPerCard = layout === '2x4' ? 320 : 420;
      
      // Adjust character limit based on font size
      let fontSizeMultiplier = 1.0;
      if (fontSize === 'text-base') {
        // Large font (text-base) - reduce character limit by 25%
        fontSizeMultiplier = 0.75;
      } else if (fontSize === 'text-xs') {
        // Small font (text-xs) - increase character limit by 25%
        fontSizeMultiplier = 1.25;
      }
      
      const CHARS_PER_CARD = Math.floor(baseCharsPerCard * fontSizeMultiplier);
      
      console.log(`Characters per card: ${CHARS_PER_CARD} (base: ${baseCharsPerCard}, multiplier: ${fontSizeMultiplier})`);
      
      // Initialize result array
      const result: string[] = [];
      
      if (!content) {
        // Handle empty content case
        result.push("");
      } else {
        // STEP 1: Split content into paragraphs
        const paragraphs = content
          .replace(/\r\n/g, '\n') // Normalize line breaks
          .replace(/\r/g, '\n')
          .split(/\n\s*\n/)
          .filter(p => p.trim().length > 0);
        
        // STEP 2: Break paragraphs into sentences while preserving paragraph boundaries
        interface TextChunk {
          text: string;
          isParagraphStart: boolean;
        }
        
        const chunks: TextChunk[] = [];
        
        paragraphs.forEach((paragraph, idx) => {
          // Split paragraph into sentences
          const sentences = paragraph
            .replace(/([.!?])\s+/g, '$1|||')
            .split('|||')
            .filter(s => s.trim().length > 0);
          
          sentences.forEach((sentence, sentenceIdx) => {
            chunks.push({
              text: sentence.trim(),
              isParagraphStart: sentenceIdx === 0 && idx > 0 // Mark start of new paragraphs (except first)
            });
          });
        });
        
        // STEP 3: Create cards with appropriate amount of content
        let currentCard = '';
        let currentCardLength = 0;
        
        chunks.forEach((chunk, idx) => {
          // Add paragraph break if needed
          let textToAdd = chunk.text;
          if (chunk.isParagraphStart && currentCard.length > 0) {
            textToAdd = '\n\n' + textToAdd;
            // Add 2 to account for the newlines
            currentCardLength += 2;
          } else if (idx > 0 && currentCard.length > 0) {
            // Add space between sentences if not paragraph start
            textToAdd = ' ' + textToAdd;
            currentCardLength += 1;
          }
          
          // Check if adding this chunk would exceed the card's capacity
          const newLength = currentCardLength + textToAdd.length;
          
          if (newLength > CHARS_PER_CARD && currentCard.length > 0) {
            // Current chunk won't fit, save card and start a new one
            result.push(currentCard);
            currentCard = chunk.text;
            currentCardLength = chunk.text.length;
          } else {
            // Add to current card
            currentCard += textToAdd;
            currentCardLength = newLength;
          }
        });
        
        // Don't forget to add the last card if it has content
        if (currentCard.length > 0) {
          result.push(currentCard);
        }
      }
      
      console.log(`Generated ${result.length} cards from content`);
      
      // For the first page, ensure we have exactly CARDS_PER_PAGE cards
      const firstPageCards = result.slice(0, CARDS_PER_PAGE);
      
      // Fill with empty cards if needed for the first page
      while (firstPageCards.length < CARDS_PER_PAGE) {
        firstPageCards.push("");
      }
      
      // Include all cards, not just the first page
      return res.json({ 
        lines: result,
        totalCards: result.length,
        pagesRequired: Math.ceil(result.length / CARDS_PER_PAGE)
      });
    } catch (error) {
      console.error("Error parsing document:", error);
      return res.status(500).json({ message: "Failed to parse document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
