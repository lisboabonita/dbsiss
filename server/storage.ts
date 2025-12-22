import { db } from "./db";
import { 
  tours, adminUsers, siteSettings, homepageMedia, visitMetrics, tourPoints,
  type Tour, type InsertTour, type AdminUser, type InsertAdminUser,
  type SiteSetting, type InsertSiteSetting,
  type HomepageMedia, type InsertHomepageMedia,
  type VisitMetric, type InsertVisitMetric,
  type TourPoint, type InsertTourPoint
} from "@shared/schema";
import { eq, sql, asc } from "drizzle-orm";

export interface IStorage {
  getAllTours(): Promise<Tour[]>;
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
}

export class DatabaseStorage implements IStorage {
  async getAllTours(): Promise<Tour[]> {
    return await db.select().from(tours);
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
}

export const storage = new DatabaseStorage();
