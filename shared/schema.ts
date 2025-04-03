import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const cards = pgTable("cards", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  position: integer("position").notNull(),
  pageId: integer("page_id").notNull(),
});

export const cardPages = pgTable("card_pages", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  layout: text("layout").notNull().default("2x4"),
  showNumbers: boolean("show_numbers").notNull().default(true),
  fontSize: text("font_size").notNull().default("text-sm"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCardSchema = createInsertSchema(cards).pick({
  content: true,
  position: true,
  pageId: true,
});

export const insertCardPageSchema = createInsertSchema(cardPages).pick({
  title: true,
  layout: true,
  showNumbers: true,
  fontSize: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cards.$inferSelect;

export type InsertCardPage = z.infer<typeof insertCardPageSchema>;
export type CardPage = typeof cardPages.$inferSelect;
