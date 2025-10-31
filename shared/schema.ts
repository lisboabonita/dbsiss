import { z } from "zod";

export const tourSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(["Van Tours", "Walking Tours", "Private Tours"]),
  price: z.number(),
  originalPrice: z.number().optional(),
  rating: z.number().min(0).max(5),
  image: z.string(),
  description: z.string(),
  onSale: z.boolean().optional(),
});

export const testimonialSchema = z.object({
  id: z.string(),
  quote: z.string(),
  author: z.string(),
  rating: z.number().min(0).max(5),
});

export const categoryTourSchema = z.object({
  id: z.string(),
  title: z.string(),
  image: z.string(),
});

export type Tour = z.infer<typeof tourSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type CategoryTour = z.infer<typeof categoryTourSchema>;