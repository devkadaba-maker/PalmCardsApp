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
      
      console.log("Received text content for parsing:", req.body.content.substring(0, 50) + "...");
      
      const content = validation.data.content;
      
      // Characters per card - reduced from previous 500 to balance content per card
      const CHARS_PER_CARD = 300;
      
      // Break content into logical chunks (paragraphs)
      const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim());
      console.log(`Found ${paragraphs.length} paragraphs in content`);
      
      // Initialize result
      const result: string[] = [];
      
      // Case 1: We have multiple paragraphs - each can be its own card
      // But we'll combine very small paragraphs
      if (paragraphs.length > 0) {
        let currentCardContent = '';
        let currentCardLength = 0;
        
        for (const paragraph of paragraphs) {
          // If this paragraph would make card too long, create a new card
          if (currentCardLength + paragraph.length > CHARS_PER_CARD) {
            if (currentCardContent) {
              result.push(currentCardContent);
              currentCardContent = paragraph;
              currentCardLength = paragraph.length;
            } else {
              // If a single paragraph is longer than our limit, we'll split it later
              result.push(paragraph);
            }
          } else {
            // Add paragraph to current card with proper spacing
            if (currentCardContent) {
              currentCardContent += '\n\n' + paragraph;
              currentCardLength += paragraph.length + 2; // +2 for the newlines
            } else {
              currentCardContent = paragraph;
              currentCardLength = paragraph.length;
            }
          }
        }
        
        // Don't forget the last batch
        if (currentCardContent && !result.includes(currentCardContent)) {
          result.push(currentCardContent);
        }
      }
      
      // Case 2: No paragraphs but we have some content - try lines
      if (result.length === 0 && content.trim()) {
        const lines = content.split(/\n/).filter(line => line.trim());
        console.log(`Found ${lines.length} lines in content`);
        
        let currentCardContent = '';
        let currentCardLength = 0;
        
        for (const line of lines) {
          if (currentCardLength + line.length > CHARS_PER_CARD) {
            result.push(currentCardContent);
            currentCardContent = line;
            currentCardLength = line.length;
          } else {
            if (currentCardContent) {
              currentCardContent += '\n' + line;
              currentCardLength += line.length + 1; // +1 for the newline
            } else {
              currentCardContent = line;
              currentCardLength = line.length;
            }
          }
        }
        
        if (currentCardContent && !result.includes(currentCardContent)) {
          result.push(currentCardContent);
        }
      }
      
      // Case 3: Still no results, we might have a huge blob of text - split by sentences
      if (result.length === 0 && content.trim()) {
        console.log("Splitting content by sentences");
        const sentences = content.split(/[.!?]+\s+/).filter(s => s.trim());
        
        let currentCardContent = '';
        let currentCardLength = 0;
        
        for (const sentence of sentences) {
          const sentenceWithPeriod = sentence.trim() + '. ';
          
          if (currentCardLength + sentenceWithPeriod.length > CHARS_PER_CARD) {
            result.push(currentCardContent);
            currentCardContent = sentenceWithPeriod;
            currentCardLength = sentenceWithPeriod.length;
          } else {
            currentCardContent += sentenceWithPeriod;
            currentCardLength += sentenceWithPeriod.length;
          }
        }
        
        if (currentCardContent && !result.includes(currentCardContent)) {
          result.push(currentCardContent);
        }
      }
      
      // Case 4: Still nothing? Just split by character count
      if (result.length === 0 && content.trim()) {
        console.log("Splitting content by character count");
        let remainingText = content.trim();
        
        while (remainingText.length > 0) {
          const chunkSize = Math.min(remainingText.length, CHARS_PER_CARD);
          result.push(remainingText.substring(0, chunkSize));
          remainingText = remainingText.substring(chunkSize);
        }
      }
      
      // Make sure we return at least one item even if content was empty
      if (result.length === 0) {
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
