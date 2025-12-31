import { pgTable, text, integer, boolean, serial, real, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const countries = pgTable("countries", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  namePl: text("name_pl"),
  nameEs: text("name_es"),
  namePt: text("name_pt"),
  flagEmoji: text("flag_emoji").notNull().default("🌍"),
  defaultLanguage: text("default_language").notNull().default("en"),
  isActive: boolean("is_active").default(true),
  orderIndex: integer("order_index").notNull().default(0),
});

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
  countryId: integer("country_id"),
  primaryLanguage: text("primary_language").notNull().default("en"),
  title: text("title").notNull(),
  titlePl: text("title_pl"),
  titleEs: text("title_es"),
  titlePt: text("title_pt"),
  description: text("description").notNull(),
  descriptionPl: text("description_pl"),
  descriptionEs: text("description_es"),
  descriptionPt: text("description_pt"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  duration: text("duration"),
  durationPl: text("duration_pl"),
  durationEs: text("duration_es"),
  durationPt: text("duration_pt"),
  category: text("category").notNull().default("group"),
  images: text("images").array().notNull().default([]),
  rating: real("rating").default(5),
  onSale: boolean("on_sale").default(false),
  featured: boolean("featured").default(false),
  latitude: real("latitude"),
  longitude: real("longitude"),
  locationName: text("location_name"),
  locationNamePl: text("location_name_pl"),
  locationNameEs: text("location_name_es"),
  locationNamePt: text("location_name_pt"),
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
  nameEs: text("name_es"),
  namePt: text("name_pt"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  isMeetingPoint: boolean("is_meeting_point").default(false),
});

export const tourDates = pgTable("tour_dates", {
  id: serial("id").primaryKey(),
  tourId: integer("tour_id").notNull(),
  availableDate: date("available_date").notNull(),
  capacity: integer("capacity").default(20),
  bookedCount: integer("booked_count").default(0),
  isActive: boolean("is_active").default(true),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  tourId: integer("tour_id").notNull(),
  tourDateId: integer("tour_date_id").notNull(),
  language: text("language").notNull().default("en"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  partySize: integer("party_size").notNull().default(1),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  rating: integer("rating").notNull().default(5),
  comment: text("comment").notNull(),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  language: text("language").notNull().default("en"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCountrySchema = createInsertSchema(countries).omit({ id: true });
export const insertTourSchema = createInsertSchema(tours).omit({ id: true });
export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true });
export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true });
export const insertHomepageMediaSchema = createInsertSchema(homepageMedia).omit({ id: true });
export const insertVisitMetricSchema = createInsertSchema(visitMetrics).omit({ id: true });
export const insertTourPointSchema = createInsertSchema(tourPoints).omit({ id: true });
export const insertTourDateSchema = createInsertSchema(tourDates).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribers).omit({ id: true, createdAt: true });

export type Country = typeof countries.$inferSelect;
export type InsertCountry = z.infer<typeof insertCountrySchema>;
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
export type TourDate = typeof tourDates.$inferSelect;
export type InsertTourDate = z.infer<typeof insertTourDateSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;

export type Language = "en" | "pl" | "es" | "pt";
