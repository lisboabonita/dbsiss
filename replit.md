# Deluxe Tours - Premium Tour Operator Website

## Overview
A beautiful, premium landing page for a luxury tour operator business based in Portugal. The site showcases various tour categories (Van Tours, Walking Tours, Private Tours) with an elegant, high-end design inspired by deluxetours.pt.

## Current State
- **Status**: MVP Complete
- **Stack**: React + TypeScript frontend with Express.js backend
- **Storage**: In-memory storage (no database needed for landing page)
- **Design**: Premium travel website with luxury positioning

## Recent Changes (October 31, 2025)
- Created complete frontend design with premium components
- Implemented hero section with glass-morphism overlay
- Built tour cards with ratings, pricing, and sale badges
- Added category sections with hover effects
- Created testimonials section with client reviews
- Implemented navigation with mobile menu and theme toggle
- Added footer with newsletter signup
- Connected frontend to backend API
- Set up API routes for tours, testimonials, and category tours

## Project Architecture

### Frontend (`client/src/`)
- **Pages**:
  - `Home.tsx` - Main landing page with all sections
  - `not-found.tsx` - 404 page

- **Components**:
  - `Navigation.tsx` - Sticky header with mobile menu and theme toggle
  - `HeroSection.tsx` - Full-screen hero with CTA buttons
  - `TourCard.tsx` - Reusable tour card with image, price, rating
  - `CategorySection.tsx` - Grid layout for tour categories
  - `TestimonialCard.tsx` - Client testimonial cards
  - `AboutSection.tsx` - Company mission and stats
  - `Footer.tsx` - Footer with links, contact, newsletter

### Backend (`server/`)
- **API Routes** (`routes.ts`):
  - `GET /api/tours` - Get all tours
  - `GET /api/tours/category/:category` - Get tours by category
  - `GET /api/tours/:id` - Get single tour
  - `GET /api/testimonials` - Get all testimonials
  - `GET /api/category-tours/:category` - Get category tours
  - `GET /api/images/:type` - Serve tour images

- **Storage** (`storage.ts`):
  - In-memory data storage for tours, testimonials, category tours
  - No database required (static content)

### Shared (`shared/`)
- **Schema** (`schema.ts`):
  - `Tour` - Tour data type with pricing, ratings, images
  - `Testimonial` - Client testimonial type
  - `CategoryTour` - Simplified tour type for category grids

## Design System
- **Colors**: Blue primary (#215BCC), neutral grays, premium feel
- **Typography**: 
  - Headings: 'Playfair Display' (serif) for luxury
  - Body: 'Inter' (sans-serif) for readability
- **Components**: Shadcn UI with custom styling
- **Interactions**: Hover elevations, smooth transitions
- **Dark Mode**: Full support with theme toggle

## Key Features
1. **Hero Section**: Full-screen with background image and glass-morphism card
2. **Tour Showcase**: Grid of tour cards with images, prices, ratings, sale badges
3. **Category Sections**: Van Tours, Walking Tours with image grids
4. **Testimonials**: Client reviews with star ratings
5. **About Section**: Company mission with trust indicators
6. **Responsive Design**: Mobile-first, works on all screen sizes
7. **Theme Toggle**: Light/dark mode support
8. **Smooth Navigation**: Scroll-to-section functionality

## User Preferences
- Language: Polish (interface can be in Polish or English)
- Design: Premium, luxury aesthetic inspired by deluxetours.pt
- Focus: Landing page for tour operator business

## Development Notes
- All tour data is stored in-memory (no database needed)
- Images are generated AI images stored in `attached_assets/generated_images/`
- Mock data comments marked with `//todo: remove mock functionality`
- Uses TanStack Query for data fetching
- Workflow "Start application" runs `npm run dev`