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
        content: z.string()
      });
      
      const validation = contentSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid content" });
      }
      
      const content = validation.data.content;
      
      // Estimated characters per card (about 6 lines of text per card)
      const CHARS_PER_CARD = 500;
      
      // Break content into logical chunks (paragraphs)
      const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim());
      
      // Initialize result
      const result: string[] = [];
      
      // If we have very few paragraphs, or if they're small, keep them as is
      if (paragraphs.length <= 3 || paragraphs.every(p => p.length < CHARS_PER_CARD)) {
        result.push(...paragraphs);
      } else {
        // For longer content, combine paragraphs to create cards with more content
        let currentCardContent = '';
        
        for (const paragraph of paragraphs) {
          // If adding this paragraph would make the card too long, push current content
          // and start a new card
          if (currentCardContent && (currentCardContent.length + paragraph.length > CHARS_PER_CARD)) {
            result.push(currentCardContent);
            currentCardContent = paragraph;
          } else {
            // Add paragraph to current card content with appropriate spacing
            if (currentCardContent) {
              currentCardContent += '\n\n' + paragraph;
            } else {
              currentCardContent = paragraph;
            }
          }
        }
        
        // Don't forget to add the last card if it has content
        if (currentCardContent) {
          result.push(currentCardContent);
        }
      }
      
      // If we didn't get any chunks (empty content or strange format),
      // try splitting by new lines instead
      if (result.length === 0 && content.trim()) {
        const lines = content.split(/\n/).filter(line => line.trim());
        let currentCardContent = '';
        
        for (const line of lines) {
          if (currentCardContent && (currentCardContent.length + line.length > CHARS_PER_CARD)) {
            result.push(currentCardContent);
            currentCardContent = line;
          } else {
            if (currentCardContent) {
              currentCardContent += '\n' + line;
            } else {
              currentCardContent = line;
            }
          }
        }
        
        if (currentCardContent) {
          result.push(currentCardContent);
        }
      }
      
      // If all else fails and we have a single giant block of text,
      // split it by character count but try to break at sentence endings
      if (result.length === 0 && content.trim()) {
        let remainingText = content.trim();
        
        while (remainingText.length > 0) {
          let breakPoint = Math.min(remainingText.length, CHARS_PER_CARD);
          
          // Try to find a sentence end within the last ~20% of the character limit
          if (breakPoint < remainingText.length) {
            const lookbackZone = remainingText.substring(
              Math.max(0, breakPoint - 100), 
              breakPoint
            );
            
            const lastPeriod = lookbackZone.lastIndexOf('.');
            const lastQuestion = lookbackZone.lastIndexOf('?');
            const lastExclamation = lookbackZone.lastIndexOf('!');
            
            const sentenceEnd = Math.max(
              lastPeriod, 
              lastQuestion, 
              lastExclamation
            );
            
            if (sentenceEnd !== -1) {
              breakPoint = breakPoint - (lookbackZone.length - sentenceEnd - 1);
            }
          }
          
          result.push(remainingText.substring(0, breakPoint).trim());
          remainingText = remainingText.substring(breakPoint).trim();
        }
      }
      
      // Make sure we return at least one item even if content was empty
      if (result.length === 0) {
        result.push("");
      }
      
      return res.json({ lines: result });
    } catch (error) {
      return res.status(500).json({ message: "Failed to parse document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
