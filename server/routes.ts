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
        // Normalize the input text - collapse multiple newlines, handle different line break styles
        const normalizedText = content
          .replace(/\r\n/g, '\n')
          .replace(/\r/g, '\n')
          .replace(/\n{3,}/g, '\n\n');
        
        // Preserve paragraph boundaries by replacing double newlines with a marker
        const paragraphMarker = '||PARAGRAPH||';
        const textWithMarkers = normalizedText.replace(/\n\s*\n/g, paragraphMarker);
        
        // Calculate approximately how much text per card
        const totalChars = textWithMarkers.length;
        const charsPerCard = Math.ceil(totalChars / TARGET_CARD_COUNT);
        
        console.log(`Total characters: ${totalChars}, distributing ~${charsPerCard} chars per card`);
        
        let remainingText = textWithMarkers;
        
        // Simple even distribution - divide text into equal parts
        while (remainingText.length > 0) {
          let breakPoint = Math.min(remainingText.length, charsPerCard);
          
          // Try not to break in the middle of a paragraph if possible
          if (breakPoint < remainingText.length) {
            const segment = remainingText.substring(0, breakPoint);
            
            // Check if we're in the middle of a paragraph
            const paragraphMarkerPos = segment.lastIndexOf(paragraphMarker);
            
            // If we found a paragraph marker and it's reasonably positioned,
            // break at the end of that paragraph
            if (paragraphMarkerPos !== -1 && paragraphMarkerPos > charsPerCard * 0.7) {
              breakPoint = paragraphMarkerPos + paragraphMarker.length;
            } else {
              // No paragraph break, try to find a sentence break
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
              
              // If we found a sentence end and it's reasonably positioned,
              // break at the end of that sentence
              if (sentenceEnd !== -1 && sentenceEnd > lookbackZone.length * 0.5) {
                breakPoint = breakPoint - (lookbackZone.length - sentenceEnd - 1);
              } else {
                // No good sentence break, try to find a line break
                const lastNewline = lookbackZone.lastIndexOf('\n');
                if (lastNewline !== -1 && lastNewline > lookbackZone.length * 0.5) {
                  breakPoint = breakPoint - (lookbackZone.length - lastNewline - 1);
                } else {
                  // As a last resort, try to break at a space
                  const lastSpace = lookbackZone.lastIndexOf(' ');
                  if (lastSpace !== -1 && lastSpace > lookbackZone.length * 0.7) {
                    breakPoint = breakPoint - (lookbackZone.length - lastSpace - 1);
                  }
                }
              }
            }
          }
          
          let chunk = remainingText.substring(0, breakPoint);
          // Convert paragraph markers back to newlines
          chunk = chunk.replace(new RegExp(paragraphMarker, 'g'), '\n\n');
          
          result.push(chunk.trim());
          remainingText = remainingText.substring(breakPoint);
        }
      }
      
      // Make sure we return the right number of cards
      // Remove excess cards if we have too many
      if (result.length > TARGET_CARD_COUNT) {
        // Combine the last few cards if we have too many
        const excess = result.splice(TARGET_CARD_COUNT - 1);
        result[TARGET_CARD_COUNT - 1] += '\n\n' + excess.join('\n\n');
      }
      
      // Fill with empty cards if we have too few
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
