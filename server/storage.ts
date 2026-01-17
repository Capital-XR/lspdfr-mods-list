import { db } from "./db";
import { mods, type Mod, type InsertMod } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getMods(): Promise<Mod[]>;
  getMod(id: number): Promise<Mod | undefined>;
  createMod(mod: InsertMod): Promise<Mod>;
  updateMod(id: number, updates: Partial<InsertMod>): Promise<Mod>;
  deleteMod(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getMods(): Promise<Mod[]> {
    return await db.select().from(mods);
  }

  async getMod(id: number): Promise<Mod | undefined> {
    const [mod] = await db.select().from(mods).where(eq(mods.id, id));
    return mod;
  }

  async createMod(insertMod: InsertMod): Promise<Mod> {
    const [mod] = await db.insert(mods).values(insertMod).returning();
    return mod;
  }

  async updateMod(id: number, updates: Partial<InsertMod>): Promise<Mod> {
    const [updated] = await db.update(mods)
      .set(updates)
      .where(eq(mods.id, id))
      .returning();
    return updated;
  }

  async deleteMod(id: number): Promise<void> {
    await db.delete(mods).where(eq(mods.id, id));
  }
}

export const storage = new DatabaseStorage();
