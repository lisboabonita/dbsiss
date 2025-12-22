import { pgTable, text, integer, boolean, serial, real, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  valuePl: text("value_pl"),
  namespace: text("namespace").notNull().default("general"),
});

export const homepageMedia = pgTable("homepage_media", {
  id: serial("id").primaryKey(),
  section: text("section").notNull(),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text"),
  altTextPl: text("alt_text_pl"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const visitMetrics = pgTable("visit_metrics", {
  id: serial("id").primaryKey(),
  visitDate: date("visit_date").notNull(),
  pageType: text("page_type").notNull().default("home"),
  tourId: integer("tour_id"),
  pageViews: integer("page_views").notNull().default(0),
  uniqueVisitors: integer("unique_visitors").notNull().default(0),
});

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
  latitude: real("latitude"),
  longitude: real("longitude"),
  locationName: text("location_name"),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const tourPoints = pgTable("tour_points", {
  id: serial("id").primaryKey(),
  tourId: integer("tour_id").notNull(),
  name: text("name").notNull(),
  namePl: text("name_pl"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  isMeetingPoint: boolean("is_meeting_point").default(false),
});

export const insertTourSchema = createInsertSchema(tours).omit({ id: true });
export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true });
export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true });
export const insertHomepageMediaSchema = createInsertSchema(homepageMedia).omit({ id: true });
export const insertVisitMetricSchema = createInsertSchema(visitMetrics).omit({ id: true });
export const insertTourPointSchema = createInsertSchema(tourPoints).omit({ id: true });

export type Tour = typeof tours.$inferSelect;
export type InsertTour = z.infer<typeof insertTourSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;
export type HomepageMedia = typeof homepageMedia.$inferSelect;
export type InsertHomepageMedia = z.infer<typeof insertHomepageMediaSchema>;
export type VisitMetric = typeof visitMetrics.$inferSelect;
export type InsertVisitMetric = z.infer<typeof insertVisitMetricSchema>;
export type TourPoint = typeof tourPoints.$inferSelect;
export type InsertTourPoint = z.infer<typeof insertTourPointSchema>;
