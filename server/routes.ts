import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import express from "express";
import { insertTourSchema, insertSiteSettingSchema, insertHomepageMediaSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { sendNewTourNotification } from "./email";

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const uploadDir = "attached_assets/uploads";
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed"));
  },
});

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "lisboa2024";

const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${ADMIN_PASSWORD}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/attached_assets", express.static("attached_assets"));

  app.get("/api/tours", async (_req, res) => {
    try {
      const tours = await storage.getAllTours();
      res.json(tours);
    } catch (error) {
      console.error("Error fetching tours:", error);
      res.status(500).json({ error: "Failed to fetch tours" });
    }
  });

  app.get("/api/tours/:id", async (req, res) => {
    try {
      const tourId = parseInt(req.params.id);
      const tour = await storage.getTour(tourId);
      if (!tour) {
        return res.status(404).json({ error: "Tour not found" });
      }
      const points = await storage.getTourPoints(tourId);
      res.json({ ...tour, points });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour" });
    }
  });

  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      res.json({ success: true, token: ADMIN_PASSWORD });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });

  app.post("/api/admin/tours", adminAuth, async (req, res) => {
    try {
      const validatedData = insertTourSchema.parse(req.body);
      const tour = await storage.createTour(validatedData);
      res.status(201).json(tour);
    } catch (error) {
      res.status(400).json({ error: "Invalid tour data" });
    }
  });

  app.patch("/api/admin/tours/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const partialSchema = insertTourSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const tour = await storage.updateTour(id, validatedData);
      if (!tour) {
        return res.status(404).json({ error: "Tour not found" });
      }
      res.json(tour);
    } catch (error) {
      console.error("Error updating tour:", error);
      res.status(400).json({ error: "Failed to update tour" });
    }
  });

  app.delete("/api/admin/tours/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTour(id);
      if (!deleted) {
        return res.status(404).json({ error: "Tour not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete tour" });
    }
  });

  app.put("/api/admin/tours/:id/points", adminAuth, async (req, res) => {
    try {
      const tourId = parseInt(req.params.id);
      const { points } = req.body;
      if (!Array.isArray(points)) {
        return res.status(400).json({ error: "Points must be an array" });
      }
      const savedPoints = await storage.setTourPoints(tourId, points);
      res.json(savedPoints);
    } catch (error) {
      console.error("Error saving tour points:", error);
      res.status(500).json({ error: "Failed to save tour points" });
    }
  });

  app.post("/api/admin/upload", adminAuth, upload.single("image"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const imageUrl = `/attached_assets/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
  });

  app.delete("/api/admin/images", adminAuth, (req, res) => {
    try {
      const { url } = req.body;
      if (url && url.startsWith("/attached_assets/uploads/")) {
        const filePath = url.substring(1);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete image" });
    }
  });

  // Site Settings routes
  app.get("/api/settings", async (_req, res) => {
    try {
      const settings = await storage.getAllSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.get("/api/admin/settings", adminAuth, async (_req, res) => {
    try {
      const settings = await storage.getAllSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/admin/settings", adminAuth, async (req, res) => {
    try {
      const validatedData = insertSiteSettingSchema.parse(req.body);
      const setting = await storage.upsertSetting(validatedData);
      res.json(setting);
    } catch (error) {
      res.status(400).json({ error: "Invalid setting data" });
    }
  });

  app.delete("/api/admin/settings/:key", adminAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteSetting(req.params.key);
      if (!deleted) {
        return res.status(404).json({ error: "Setting not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete setting" });
    }
  });

  // Homepage Media routes
  app.get("/api/media", async (_req, res) => {
    try {
      const media = await storage.getAllHomepageMedia();
      res.json(media);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch media" });
    }
  });

  app.get("/api/admin/media", adminAuth, async (_req, res) => {
    try {
      const media = await storage.getAllHomepageMedia();
      res.json(media);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch media" });
    }
  });

  app.post("/api/admin/media", adminAuth, async (req, res) => {
    try {
      const validatedData = insertHomepageMediaSchema.parse(req.body);
      const media = await storage.createMedia(validatedData);
      res.status(201).json(media);
    } catch (error) {
      res.status(400).json({ error: "Invalid media data" });
    }
  });

  app.patch("/api/admin/media/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const partialSchema = insertHomepageMediaSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const media = await storage.updateMedia(id, validatedData);
      if (!media) {
        return res.status(404).json({ error: "Media not found" });
      }
      res.json(media);
    } catch (error) {
      res.status(400).json({ error: "Failed to update media" });
    }
  });

  app.delete("/api/admin/media/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteMedia(id);
      if (!deleted) {
        return res.status(404).json({ error: "Media not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete media" });
    }
  });

  // Analytics routes
  app.get("/api/admin/analytics", adminAuth, async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const metrics = await storage.getVisitMetrics(days);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.post("/api/track", async (req, res) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { pageType = "home", tourId } = req.body || {};
      await storage.trackVisit(today, pageType, tourId ? parseInt(tourId) : undefined);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to track visit" });
    }
  });

  app.get("/api/admin/analytics/tours", adminAuth, async (_req, res) => {
    try {
      const metrics = await storage.getVisitMetricsByPage("tour");
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour analytics" });
    }
  });

  // Geocoding proxy (to avoid CORS issues with Photon API)
  app.get("/api/geocode", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 3) {
        return res.json({ features: [] });
      }
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Geocoding error:", error);
      res.status(500).json({ error: "Failed to geocode", features: [] });
    }
  });

  // Tour dates routes (public)
  app.get("/api/tours/:id/dates", async (req, res) => {
    try {
      const tourId = parseInt(req.params.id);
      const dates = await storage.getAvailableTourDates(tourId);
      res.json(dates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour dates" });
    }
  });

  // Tour dates routes (admin)
  app.get("/api/admin/tours/:id/dates", adminAuth, async (req, res) => {
    try {
      const tourId = parseInt(req.params.id);
      const dates = await storage.getTourDates(tourId);
      res.json(dates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour dates" });
    }
  });

  app.post("/api/admin/tours/:id/dates", adminAuth, async (req, res) => {
    try {
      const tourId = parseInt(req.params.id);
      const { availableDate, capacity, isActive } = req.body;
      const date = await storage.createTourDate({
        tourId,
        availableDate,
        capacity: capacity || 20,
        bookedCount: 0,
        isActive: isActive !== false,
      });
      res.json(date);
    } catch (error) {
      res.status(500).json({ error: "Failed to create tour date" });
    }
  });

  app.delete("/api/admin/dates/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTourDate(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete tour date" });
    }
  });

  // Booking routes (public)
  app.post("/api/bookings", async (req, res) => {
    try {
      const { tourId, tourDateId, language, firstName, lastName, email, phone, partySize, notes } = req.body;
      
      if (!tourId || !tourDateId || !firstName || !lastName || !email || !phone) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const booking = await storage.createBooking({
        tourId,
        tourDateId,
        language: language || "en",
        firstName,
        lastName,
        email,
        phone,
        partySize: partySize || 1,
        notes,
        status: "pending",
      });
      
      await storage.incrementBookedCount(tourDateId, partySize || 1);
      
      // TODO: Send email notification when Resend API key is configured
      
      res.json(booking);
    } catch (error) {
      console.error("Booking error:", error);
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  // Booking routes (admin)
  app.get("/api/admin/bookings", adminAuth, async (_req, res) => {
    try {
      const allBookings = await storage.getAllBookings();
      res.json(allBookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.patch("/api/admin/bookings/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const booking = await storage.updateBooking(id, req.body);
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to update booking" });
    }
  });

  app.delete("/api/admin/bookings/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBooking(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete booking" });
    }
  });

  // Review routes (public)
  app.get("/api/reviews", async (_req, res) => {
    try {
      const approvedReviews = await storage.getApprovedReviews();
      res.json(approvedReviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const { name, email, rating, comment } = req.body;
      const review = await storage.createReview({
        name,
        email: email || null,
        rating: rating || 5,
        comment,
        isApproved: false,
      });
      res.json(review);
    } catch (error) {
      console.error("Review error:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // Review routes (admin)
  app.get("/api/admin/reviews", adminAuth, async (_req, res) => {
    try {
      const allReviews = await storage.getAllReviews();
      res.json(allReviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.patch("/api/admin/reviews/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const review = await storage.updateReview(id, req.body);
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Failed to update review" });
    }
  });

  app.delete("/api/admin/reviews/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteReview(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  // Translation endpoint using DeepL
  app.post("/api/admin/translate", adminAuth, async (req, res) => {
    try {
      const { text, targetLang } = req.body;
      
      if (!text || !targetLang) {
        return res.status(400).json({ error: "Missing text or targetLang" });
      }

      const apiKey = process.env.DEEPL_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Translation service not configured" });
      }

      const deeplUrl = apiKey.endsWith(":fx") 
        ? "https://api-free.deepl.com/v2/translate"
        : "https://api.deepl.com/v2/translate";

      const langMap: Record<string, string> = {
        en: "EN",
        es: "ES", 
        pt: "PT-PT",
        pl: "PL"
      };

      const params = new URLSearchParams();
      params.append("text", text);
      params.append("target_lang", langMap[targetLang] || targetLang.toUpperCase());
      params.append("source_lang", "PL");

      const response = await fetch(deeplUrl, {
        method: "POST",
        headers: {
          "Authorization": `DeepL-Auth-Key ${apiKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("DeepL error:", errorText);
        return res.status(500).json({ error: "Translation failed" });
      }

      const data = await response.json();
      const translatedText = data.translations?.[0]?.text || text;
      
      res.json({ translatedText });
    } catch (error) {
      console.error("Translation error:", error);
      res.status(500).json({ error: "Translation service error" });
    }
  });

  // Newsletter subscription (public)
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const { email, language } = req.body;
      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "Invalid email" });
      }
      const subscriber = await storage.subscribeNewsletter({
        email,
        language: language || "en",
        isActive: true,
      });
      res.json({ success: true, subscriber });
    } catch (error) {
      console.error("Newsletter subscribe error:", error);
      res.status(500).json({ error: "Failed to subscribe" });
    }
  });

  app.post("/api/newsletter/unsubscribe", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email required" });
      }
      await storage.unsubscribeNewsletter(email);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to unsubscribe" });
    }
  });

  // Newsletter admin routes
  app.get("/api/admin/newsletter", adminAuth, async (_req, res) => {
    try {
      const subscribers = await storage.getAllNewsletterSubscribers();
      res.json(subscribers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subscribers" });
    }
  });

  app.delete("/api/admin/newsletter/:id", adminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteNewsletterSubscriber(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete subscriber" });
    }
  });

  // Send newsletter notification to subscribers (when new tour is added)
  app.post("/api/admin/newsletter/send", adminAuth, async (req, res) => {
    try {
      const { tourId } = req.body;
      
      if (!tourId) {
        return res.status(400).json({ error: "Tour ID required" });
      }
      
      const tour = await storage.getTour(parseInt(tourId));
      if (!tour) {
        return res.status(404).json({ error: "Tour not found" });
      }
      
      const subscribers = await storage.getActiveNewsletterSubscribers();
      
      if (subscribers.length === 0) {
        return res.json({ 
          success: true, 
          message: "No active subscribers",
          sent: 0,
          failed: 0
        });
      }
      
      const result = await sendNewTourNotification(
        subscribers.map(s => ({ email: s.email, language: s.language })),
        tour
      );
      
      res.json({ 
        success: true, 
        message: `Newsletter sent to ${result.sent} subscribers`,
        sent: result.sent,
        failed: result.failed
      });
    } catch (error) {
      console.error("Newsletter send error:", error);
      res.status(500).json({ error: "Failed to send newsletter" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
