import { cards, cardPages, type Card, type InsertCard, type CardPage, type InsertCardPage } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  getUser(id: number): Promise<any | undefined>;
  getUserByUsername(username: string): Promise<any | undefined>;
  
  // Card related storage methods
  getCards(pageId: number): Promise<Card[]>;
  getCard(id: number): Promise<Card | undefined>;
  createCard(card: InsertCard): Promise<Card>;
  updateCard(id: number, content: string): Promise<Card | undefined>;
  deleteCard(id: number): Promise<boolean>;
  
  // Card pages related storage methods
  getCardPages(): Promise<CardPage[]>;
  getCardPage(id: number): Promise<CardPage | undefined>;
  createCardPage(page: InsertCardPage): Promise<CardPage>;
  updateCardPage(id: number, page: Partial<InsertCardPage>): Promise<CardPage | undefined>;
  deleteCardPage(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, any>;
  private cardsData: Map<number, Card>;
  private cardPagesData: Map<number, CardPage>;
  currentUserId: number;
  currentCardId: number;
  currentPageId: number;

  constructor() {
    this.users = new Map();
    this.cardsData = new Map();
    this.cardPagesData = new Map();
    this.currentUserId = 1;
    this.currentCardId = 1;
    this.currentPageId = 1;
  }

  async getUser(id: number): Promise<any | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<any | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  // Card related storage methods
  async getCards(pageId: number): Promise<Card[]> {
    return Array.from(this.cardsData.values())
      .filter(card => card.pageId === pageId)
      .sort((a, b) => a.position - b.position);
  }

  async getCard(id: number): Promise<Card | undefined> {
    return this.cardsData.get(id);
  }

  async createCard(card: InsertCard): Promise<Card> {
    const id = this.currentCardId++;
    const newCard: Card = { ...card, id };
    this.cardsData.set(id, newCard);
    return newCard;
  }

  async updateCard(id: number, content: string): Promise<Card | undefined> {
    const card = this.cardsData.get(id);
    if (!card) return undefined;
    
    const updatedCard = { ...card, content };
    this.cardsData.set(id, updatedCard);
    return updatedCard;
  }

  async deleteCard(id: number): Promise<boolean> {
    return this.cardsData.delete(id);
  }

  // Card pages related storage methods
  async getCardPages(): Promise<CardPage[]> {
    return Array.from(this.cardPagesData.values());
  }

  async getCardPage(id: number): Promise<CardPage | undefined> {
    return this.cardPagesData.get(id);
  }

  async createCardPage(page: InsertCardPage): Promise<CardPage> {
    const id = this.currentPageId++;
    const newPage: CardPage = { ...page, id };
    this.cardPagesData.set(id, newPage);
    return newPage;
  }

  async updateCardPage(id: number, pageUpdate: Partial<InsertCardPage>): Promise<CardPage | undefined> {
    const page = this.cardPagesData.get(id);
    if (!page) return undefined;
    
    const updatedPage = { ...page, ...pageUpdate };
    this.cardPagesData.set(id, updatedPage);
    return updatedPage;
  }

  async deleteCardPage(id: number): Promise<boolean> {
    return this.cardPagesData.delete(id);
  }
}

export const storage = new MemStorage();
