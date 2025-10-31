import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all tours
  app.get("/api/tours", async (_req, res) => {
    try {
      const tours = await storage.getAllTours();
      res.json(tours);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tours" });
    }
  });

  // Get tours by category
  app.get("/api/tours/category/:category", async (req, res) => {
    try {
      const tours = await storage.getToursByCategory(req.params.category);
      res.json(tours);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tours by category" });
    }
  });

  // Get single tour
  app.get("/api/tours/:id", async (req, res) => {
    try {
      const tour = await storage.getTour(req.params.id);
      if (!tour) {
        return res.status(404).json({ error: "Tour not found" });
      }
      res.json(tour);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour" });
    }
  });

  // Get all testimonials
  app.get("/api/testimonials", async (_req, res) => {
    try {
      const testimonials = await storage.getAllTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  // Get category tours
  app.get("/api/category-tours/:category", async (req, res) => {
    try {
      const categoryTours = await storage.getCategoryTours(req.params.category);
      res.json(categoryTours);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch category tours" });
    }
  });

  // Serve static images
  app.get("/api/images/:type", (req, res) => {
    const imageMap: Record<string, string> = {
      palace: "Palace_tour_destination_image_233b7615.png",
      wine: "Wine_tour_experience_image_e63deb15.png",
      city: "Walking_tour_city_image_8b2a9d4a.png",
      coastal: "Coastal_nature_tour_image_1d704142.png",
      religious: "Religious_site_tour_image_04bb01a5.png",
    };

    const imageName = imageMap[req.params.type];
    if (!imageName) {
      return res.status(404).json({ error: "Image not found" });
    }

    const imagePath = path.join(process.cwd(), "attached_assets", "generated_images", imageName);
    res.sendFile(imagePath);
  });

  const httpServer = createServer(app);

  return httpServer;
}
