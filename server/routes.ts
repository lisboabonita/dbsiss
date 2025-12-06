import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import express from "express";

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static assets
  app.use("/attached_assets", express.static("attached_assets"));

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


  const httpServer = createServer(app);

  return httpServer;
}
