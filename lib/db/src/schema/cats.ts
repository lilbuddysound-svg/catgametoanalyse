import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const catsTable = pgTable("cats", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  photoUrl: text("photo_url").notNull(),
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  speed: doublePrecision("speed").notNull().default(1.0),
  jumpHeight: doublePrecision("jump_height").notNull().default(1.0),
  isTransformed: boolean("is_transformed").notNull().default(false),
  personalityType: text("personality_type").notNull().default("adventurous"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCatSchema = createInsertSchema(catsTable).omit({ id: true, createdAt: true });
export type InsertCat = z.infer<typeof insertCatSchema>;
export type Cat = typeof catsTable.$inferSelect;
