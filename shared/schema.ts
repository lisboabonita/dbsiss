import { pgTable, text, integer, boolean, serial, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tours = pgTable("tours", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titlePl: text("title_pl"),
  description: text("description").notNull(),
  descriptionPl: text("description_pl"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  duration: text("duration"),
  category: text("category").notNull().default("Van Tours"),
  images: text("images").array().notNull().default([]),
  rating: real("rating").default(5),
  onSale: boolean("on_sale").default(false),
  featured: boolean("featured").default(false),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertTourSchema = createInsertSchema(tours).omit({ id: true });
export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true });

export type Tour = typeof tours.$inferSelect;
export type InsertTour = z.infer<typeof insertTourSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
