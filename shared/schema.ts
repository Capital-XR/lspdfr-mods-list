import { pgTable, text, serial, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const mods = pgTable("mods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  url: text("url"), // Optional link to download or info
  tags: text("tags").array(), // For "also include tags"
  isOfficial: boolean("is_official").default(false), // To distinguish built-in vs added if needed, or just general use
});

export const insertModSchema = createInsertSchema(mods).omit({ id: true });

export type Mod = typeof mods.$inferSelect;
export type InsertMod = z.infer<typeof insertModSchema>;

export const categories = [
  "Callouts",
  "Backup And Support",
  "Gameplay / Utility Plugins",
  "Frameworks / Requirements",
  "Visuals / Looks",
  "Vehicles",
  "Weapons / Equipment",
  "Audio"
] as const;

export type Category = typeof categories[number];
