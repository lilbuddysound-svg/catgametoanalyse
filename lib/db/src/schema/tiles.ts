import { pgTable, text, serial, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { catsTable } from "./cats";

export const tilesTable = pgTable("tiles", {
  id: serial("id").primaryKey(),
  gridLat: integer("grid_lat").notNull(),
  gridLng: integer("grid_lng").notNull(),
  biome: text("biome").notNull(),
  seed: integer("seed").notNull(),
  features: text("features").notNull().default("{}"),
  generatedBy: integer("generated_by").references(() => catsTable.id),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("tile_grid_idx").on(table.gridLat, table.gridLng),
]);

export const insertTileSchema = createInsertSchema(tilesTable).omit({ id: true, generatedAt: true });
export type InsertTile = z.infer<typeof insertTileSchema>;
export type Tile = typeof tilesTable.$inferSelect;
