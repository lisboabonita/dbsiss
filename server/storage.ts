import { db } from "./db";
import { 
  countries, tours, adminUsers, siteSettings, homepageMedia, visitMetrics, tourPoints, tourDates, bookings, reviews, newsletterSubscribers,
  type Country, type InsertCountry,
  type Tour, type InsertTour, type AdminUser, type InsertAdminUser,
  type SiteSetting, type InsertSiteSetting,
  type HomepageMedia, type InsertHomepageMedia,
  type VisitMetric, type InsertVisitMetric,
  type TourPoint, type InsertTourPoint,
  type TourDate, type InsertTourDate,
  type Booking, type InsertBooking,
  type Review, type InsertReview,
  type NewsletterSubscriber, type InsertNewsletterSubscriber
} from "@shared/schema";
import { eq, sql, asc, desc, and, gte } from "drizzle-orm";

export interface IStorage {
  getAllCountries(): Promise<Country[]>;
  getActiveCountries(): Promise<Country[]>;
  getCountry(id: number): Promise<Country | undefined>;
  getCountryByCode(code: string): Promise<Country | undefined>;
  createCountry(country: InsertCountry): Promise<Country>;
  updateCountry(id: number, country: Partial<InsertCountry>): Promise<Country | undefined>;
  deleteCountry(id: number): Promise<boolean>;
  
  getAllTours(): Promise<Tour[]>;
  getToursByCountry(countryId: number): Promise<Tour[]>;
  getTour(id: number): Promise<Tour | undefined>;
  createTour(tour: InsertTour): Promise<Tour>;
  updateTour(id: number, tour: Partial<InsertTour>): Promise<Tour | undefined>;
  deleteTour(id: number): Promise<boolean>;
  getAdminByUsername(username: string): Promise<AdminUser | undefined>;
  createAdmin(admin: InsertAdminUser): Promise<AdminUser>;
  
  getAllSettings(): Promise<SiteSetting[]>;
  getSettingsByNamespace(namespace: string): Promise<SiteSetting[]>;
  getSetting(key: string): Promise<SiteSetting | undefined>;
  upsertSetting(setting: InsertSiteSetting): Promise<SiteSetting>;
  deleteSetting(key: string): Promise<boolean>;
  
  getAllHomepageMedia(): Promise<HomepageMedia[]>;
  getMediaBySection(section: string): Promise<HomepageMedia[]>;
  createMedia(media: InsertHomepageMedia): Promise<HomepageMedia>;
  updateMedia(id: number, media: Partial<InsertHomepageMedia>): Promise<HomepageMedia | undefined>;
  deleteMedia(id: number): Promise<boolean>;
  
  getVisitMetrics(days: number): Promise<VisitMetric[]>;
  getVisitMetricsByPage(pageType: string, tourId?: number): Promise<VisitMetric[]>;
  trackVisit(date: string, pageType: string, tourId?: number): Promise<void>;
  
  getTourPoints(tourId: number): Promise<TourPoint[]>;
  setTourPoints(tourId: number, points: Omit<InsertTourPoint, 'tourId'>[]): Promise<TourPoint[]>;
  
  getTourDates(tourId: number): Promise<TourDate[]>;
  getAvailableTourDates(tourId: number): Promise<TourDate[]>;
  createTourDate(date: InsertTourDate): Promise<TourDate>;
  updateTourDate(id: number, date: Partial<InsertTourDate>): Promise<TourDate | undefined>;
  deleteTourDate(id: number): Promise<boolean>;
  deleteTourDatesByTourId(tourId: number): Promise<boolean>;
  
  getAllBookings(): Promise<Booking[]>;
  getBookingsByTour(tourId: number): Promise<Booking[]>;
  getBooking(id: number): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: number, booking: Partial<InsertBooking>): Promise<Booking | undefined>;
  deleteBooking(id: number): Promise<boolean>;
  incrementBookedCount(tourDateId: number, count: number): Promise<void>;
  
  getAllReviews(): Promise<Review[]>;
  getApprovedReviews(): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: number, review: { isApproved?: boolean; name?: string; comment?: string; rating?: number }): Promise<Review | undefined>;
  deleteReview(id: number): Promise<boolean>;
  
  getAllNewsletterSubscribers(): Promise<NewsletterSubscriber[]>;
  getActiveNewsletterSubscribers(): Promise<NewsletterSubscriber[]>;
  subscribeNewsletter(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
  unsubscribeNewsletter(email: string): Promise<boolean>;
  deleteNewsletterSubscriber(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getAllCountries(): Promise<Country[]> {
    return await db.select().from(countries).orderBy(asc(countries.orderIndex));
  }

  async getActiveCountries(): Promise<Country[]> {
    return await db.select().from(countries)
      .where(eq(countries.isActive, true))
      .orderBy(asc(countries.orderIndex));
  }

  async getCountry(id: number): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.id, id));
    return result[0];
  }

  async getCountryByCode(code: string): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.code, code));
    return result[0];
  }

  async createCountry(country: InsertCountry): Promise<Country> {
    const result = await db.insert(countries).values(country).returning();
    return result[0];
  }

  async updateCountry(id: number, country: Partial<InsertCountry>): Promise<Country | undefined> {
    const result = await db.update(countries).set(country).where(eq(countries.id, id)).returning();
    return result[0];
  }

  async deleteCountry(id: number): Promise<boolean> {
    const result = await db.delete(countries).where(eq(countries.id, id)).returning();
    return result.length > 0;
  }

  async getAllTours(): Promise<Tour[]> {
    return await db.select().from(tours);
  }

  async getToursByCountry(countryId: number): Promise<Tour[]> {
    return await db.select().from(tours).where(eq(tours.countryId, countryId));
  }

  async getTour(id: number): Promise<Tour | undefined> {
    const result = await db.select().from(tours).where(eq(tours.id, id));
    return result[0];
  }

  async createTour(tour: InsertTour): Promise<Tour> {
    const result = await db.insert(tours).values(tour).returning();
    return result[0];
  }

  async updateTour(id: number, tour: Partial<InsertTour>): Promise<Tour | undefined> {
    const result = await db.update(tours).set(tour).where(eq(tours.id, id)).returning();
    return result[0];
  }

  async deleteTour(id: number): Promise<boolean> {
    const result = await db.delete(tours).where(eq(tours.id, id)).returning();
    return result.length > 0;
  }

  async getAdminByUsername(username: string): Promise<AdminUser | undefined> {
    const result = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return result[0];
  }

  async createAdmin(admin: InsertAdminUser): Promise<AdminUser> {
    const result = await db.insert(adminUsers).values(admin).returning();
    return result[0];
  }

  async getAllSettings(): Promise<SiteSetting[]> {
    return await db.select().from(siteSettings);
  }

  async getSettingsByNamespace(namespace: string): Promise<SiteSetting[]> {
    return await db.select().from(siteSettings).where(eq(siteSettings.namespace, namespace));
  }

  async getSetting(key: string): Promise<SiteSetting | undefined> {
    const result = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return result[0];
  }

  async upsertSetting(setting: InsertSiteSetting): Promise<SiteSetting> {
    const existing = await this.getSetting(setting.key);
    if (existing) {
      const result = await db.update(siteSettings)
        .set({ value: setting.value, valuePl: setting.valuePl, namespace: setting.namespace })
        .where(eq(siteSettings.key, setting.key))
        .returning();
      return result[0];
    }
    const result = await db.insert(siteSettings).values(setting).returning();
    return result[0];
  }

  async deleteSetting(key: string): Promise<boolean> {
    const result = await db.delete(siteSettings).where(eq(siteSettings.key, key)).returning();
    return result.length > 0;
  }

  async getAllHomepageMedia(): Promise<HomepageMedia[]> {
    return await db.select().from(homepageMedia).orderBy(homepageMedia.orderIndex);
  }

  async getMediaBySection(section: string): Promise<HomepageMedia[]> {
    return await db.select().from(homepageMedia)
      .where(eq(homepageMedia.section, section))
      .orderBy(homepageMedia.orderIndex);
  }

  async createMedia(media: InsertHomepageMedia): Promise<HomepageMedia> {
    const result = await db.insert(homepageMedia).values(media).returning();
    return result[0];
  }

  async updateMedia(id: number, media: Partial<InsertHomepageMedia>): Promise<HomepageMedia | undefined> {
    const result = await db.update(homepageMedia).set(media).where(eq(homepageMedia.id, id)).returning();
    return result[0];
  }

  async deleteMedia(id: number): Promise<boolean> {
    const result = await db.delete(homepageMedia).where(eq(homepageMedia.id, id)).returning();
    return result.length > 0;
  }

  async getVisitMetrics(days: number): Promise<VisitMetric[]> {
    return await db.select().from(visitMetrics)
      .orderBy(sql`${visitMetrics.visitDate} DESC`)
      .limit(days);
  }

  async getVisitMetricsByPage(pageType: string, tourId?: number): Promise<VisitMetric[]> {
    if (tourId) {
      return await db.select().from(visitMetrics)
        .where(sql`${visitMetrics.pageType} = ${pageType} AND ${visitMetrics.tourId} = ${tourId}`)
        .orderBy(sql`${visitMetrics.visitDate} DESC`);
    }
    return await db.select().from(visitMetrics)
      .where(eq(visitMetrics.pageType, pageType))
      .orderBy(sql`${visitMetrics.visitDate} DESC`);
  }

  async trackVisit(date: string, pageType: string = "home", tourId?: number): Promise<void> {
    const conditions = tourId 
      ? sql`${visitMetrics.visitDate} = ${date} AND ${visitMetrics.pageType} = ${pageType} AND ${visitMetrics.tourId} = ${tourId}`
      : sql`${visitMetrics.visitDate} = ${date} AND ${visitMetrics.pageType} = ${pageType} AND ${visitMetrics.tourId} IS NULL`;
    
    const existing = await db.select().from(visitMetrics).where(conditions);
    
    if (existing.length > 0) {
      await db.update(visitMetrics)
        .set({ pageViews: sql`${visitMetrics.pageViews} + 1` })
        .where(conditions);
    } else {
      await db.insert(visitMetrics).values({
        visitDate: date,
        pageType,
        tourId: tourId || null,
        pageViews: 1,
        uniqueVisitors: 1
      });
    }
  }

  async getTourPoints(tourId: number): Promise<TourPoint[]> {
    return await db.select().from(tourPoints)
      .where(eq(tourPoints.tourId, tourId))
      .orderBy(asc(tourPoints.orderIndex));
  }

  async setTourPoints(tourId: number, points: Omit<InsertTourPoint, 'tourId'>[]): Promise<TourPoint[]> {
    await db.delete(tourPoints).where(eq(tourPoints.tourId, tourId));
    
    if (points.length === 0) return [];
    
    const pointsWithTourId = points.map((p, i) => ({
      ...p,
      tourId,
      orderIndex: i,
    }));
    
    const result = await db.insert(tourPoints).values(pointsWithTourId).returning();
    return result;
  }

  async getTourDates(tourId: number): Promise<TourDate[]> {
    return await db.select().from(tourDates)
      .where(eq(tourDates.tourId, tourId))
      .orderBy(asc(tourDates.availableDate));
  }

  async getAvailableTourDates(tourId: number): Promise<TourDate[]> {
    const today = new Date().toISOString().split('T')[0];
    return await db.select().from(tourDates)
      .where(and(
        eq(tourDates.tourId, tourId),
        eq(tourDates.isActive, true),
        gte(tourDates.availableDate, today)
      ))
      .orderBy(asc(tourDates.availableDate));
  }

  async createTourDate(date: InsertTourDate): Promise<TourDate> {
    const result = await db.insert(tourDates).values(date).returning();
    return result[0];
  }

  async updateTourDate(id: number, date: Partial<InsertTourDate>): Promise<TourDate | undefined> {
    const result = await db.update(tourDates).set(date).where(eq(tourDates.id, id)).returning();
    return result[0];
  }

  async deleteTourDate(id: number): Promise<boolean> {
    const result = await db.delete(tourDates).where(eq(tourDates.id, id)).returning();
    return result.length > 0;
  }

  async deleteTourDatesByTourId(tourId: number): Promise<boolean> {
    await db.delete(tourDates).where(eq(tourDates.tourId, tourId));
    return true;
  }

  async getAllBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async getBookingsByTour(tourId: number): Promise<Booking[]> {
    return await db.select().from(bookings)
      .where(eq(bookings.tourId, tourId))
      .orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id));
    return result[0];
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(booking).returning();
    return result[0];
  }

  async updateBooking(id: number, booking: Partial<InsertBooking>): Promise<Booking | undefined> {
    const result = await db.update(bookings).set(booking).where(eq(bookings.id, id)).returning();
    return result[0];
  }

  async deleteBooking(id: number): Promise<boolean> {
    const result = await db.delete(bookings).where(eq(bookings.id, id)).returning();
    return result.length > 0;
  }

  async incrementBookedCount(tourDateId: number, count: number): Promise<void> {
    await db.update(tourDates)
      .set({ bookedCount: sql`${tourDates.bookedCount} + ${count}` })
      .where(eq(tourDates.id, tourDateId));
  }

  async getAllReviews(): Promise<Review[]> {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async getApprovedReviews(): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(eq(reviews.isApproved, true))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const result = await db.insert(reviews).values(review).returning();
    return result[0];
  }

  async updateReview(id: number, review: { isApproved?: boolean; name?: string; comment?: string; rating?: number }): Promise<Review | undefined> {
    const result = await db.update(reviews).set(review).where(eq(reviews.id, id)).returning();
    return result[0];
  }

  async deleteReview(id: number): Promise<boolean> {
    const result = await db.delete(reviews).where(eq(reviews.id, id)).returning();
    return result.length > 0;
  }

  async getAllNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
  }

  async getActiveNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return await db.select().from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.isActive, true))
      .orderBy(desc(newsletterSubscribers.createdAt));
  }

  async subscribeNewsletter(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const existing = await db.select().from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, subscriber.email));
    
    if (existing.length > 0) {
      const result = await db.update(newsletterSubscribers)
        .set({ isActive: true, language: subscriber.language })
        .where(eq(newsletterSubscribers.email, subscriber.email))
        .returning();
      return result[0];
    }
    
    const result = await db.insert(newsletterSubscribers).values(subscriber).returning();
    return result[0];
  }

  async unsubscribeNewsletter(email: string): Promise<boolean> {
    const result = await db.update(newsletterSubscribers)
      .set({ isActive: false })
      .where(eq(newsletterSubscribers.email, email))
      .returning();
    return result.length > 0;
  }

  async deleteNewsletterSubscriber(id: number): Promise<boolean> {
    const result = await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
