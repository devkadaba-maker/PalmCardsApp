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
      
      // Split the content into meaningful chunks for cards
      const content = validation.data.content;
      
      // First try to split by paragraphs (double newlines)
      let lines = content.split(/\n\s*\n/).filter(line => line.trim());
      
      // If we have too few paragraphs, split by single newlines
      if (lines.length <= 1) {
        lines = content.split(/\n/).filter(line => line.trim());
      }
      
      // If we still have very few items, try to split by sentences
      if (lines.length <= 1) {
        const sentenceRegex = /[.!?]+(?:\s+|$)/;
        lines = content.split(sentenceRegex).filter(line => line.trim());
      }
      
      // If everything else fails and we have a very long single chunk,
      // split by character count to ensure it fits on cards
      if (lines.length <= 1 && lines[0] && lines[0].length > 200) {
        const chunks = [];
        let currentLine = lines[0];
        
        while (currentLine.length > 0) {
          // Find a reasonable breaking point (ideally at a space)
          let breakPoint = 200;
          if (currentLine.length > 200) {
            // Try to find the last space before 200 characters
            const lastSpace = currentLine.substring(0, 200).lastIndexOf(' ');
            if (lastSpace > 150) { // Only use space if it's reasonably far in
              breakPoint = lastSpace;
            }
          } else {
            breakPoint = currentLine.length;
          }
          
          chunks.push(currentLine.substring(0, breakPoint).trim());
          currentLine = currentLine.substring(breakPoint).trim();
        }
        
        lines = chunks;
      }
      
      // Make sure we return an array even if there was no content
      if (lines.length === 0) {
        lines = [""];
      }
      
      return res.json({ lines });
    } catch (error) {
      return res.status(500).json({ message: "Failed to parse document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
