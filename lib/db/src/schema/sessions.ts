import { pgTable, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { catsTable } from "./cats";

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  catId: integer("cat_id").notNull().references(() => catsTable.id),
  homeLat: doublePrecision("home_lat").notNull(),
  homeLng: doublePrecision("home_lng").notNull(),
  homeGridLat: integer("home_grid_lat").notNull(),
  homeGridLng: integer("home_grid_lng").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  leftHomeAt: timestamp("left_home_at", { withTimezone: true }),
  isLost: boolean("is_lost").notNull().default(false),
  recoveredAt: timestamp("recovered_at", { withTimezone: true }),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ id: true, startedAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type GameSession = typeof sessionsTable.$inferSelect;
