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
        layout: z.enum(['2x4', '2x3']).optional()
      });
      
      const validation = contentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid content" });
      }
      
      console.log("Received text content for parsing:", req.body.content.substring(0, 50) + "...");
      
      const content = validation.data.content.trim();
      
      // Determine card count based on layout
      const layout = validation.data.layout || '2x4';
      const TARGET_CARD_COUNT = layout === '2x4' ? 8 : 6;
      
      // Initialize result array
      const result: string[] = [];
      
      if (!content) {
        // Handle empty content case
        result.push("");
      } else {
        // SIMPLER APPROACH: Split text into sentences
        // This works better for evenly distributing content
        const sentences = content
          .replace(/\r\n/g, '\n') // Normalize line breaks
          .replace(/\r/g, '\n')
          .replace(/([.!?])\s+/g, '$1|||') // Mark sentence boundaries
          .split('|||');
        
        // Remove any empty sentences
        const cleanSentences = sentences.filter(s => s.trim().length > 0);
        
        if (cleanSentences.length === 0) {
          // If no sentences were found, just add the content as is
          result.push(content);
        } else if (cleanSentences.length <= TARGET_CARD_COUNT) {
          // If we have fewer sentences than cards, put each sentence on its own card
          result.push(...cleanSentences);
          
          // Fill remaining cards with empty content
          while (result.length < TARGET_CARD_COUNT) {
            result.push("");
          }
        } else {
          // We have more sentences than cards, need to distribute sentences evenly
          const sentencesPerCard = Math.ceil(cleanSentences.length / TARGET_CARD_COUNT);
          
          // Group sentences into cards
          for (let i = 0; i < TARGET_CARD_COUNT; i++) {
            const startIdx = i * sentencesPerCard;
            const endIdx = Math.min(startIdx + sentencesPerCard, cleanSentences.length);
            
            if (startIdx < cleanSentences.length) {
              const cardContent = cleanSentences.slice(startIdx, endIdx).join(' ');
              result.push(cardContent);
            } else {
              // If we run out of sentences, add empty cards
              result.push("");
            }
          }
        }
      }
      
      // Ensure we have exactly the right number of cards
      if (result.length > TARGET_CARD_COUNT) {
        // Combine last cards if we have too many
        const excess = result.splice(TARGET_CARD_COUNT - 1);
        result[TARGET_CARD_COUNT - 1] += ' ' + excess.join(' ');
      }
      
      // Fill with empty cards if needed
      while (result.length < TARGET_CARD_COUNT) {
        result.push("");
      }
      
      console.log(`Generated ${result.length} cards from content`);
      
      return res.json({ lines: result });
    } catch (error) {
      console.error("Error parsing document:", error);
      return res.status(500).json({ message: "Failed to parse document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
