# Lisboa Bonita Tours - Premium Tour Operator Website

## Overview
A beautiful, premium bilingual (Polish/English) landing page for a luxury tour operator business based in Portugal. The site showcases various tour categories with an elegant dark gradient theme and includes a comprehensive admin panel.

## Current State
- **Status**: MVP Complete with Admin Panel
- **Stack**: React + TypeScript frontend with Express.js backend
- **Storage**: PostgreSQL database (Neon-backed) with Drizzle ORM
- **Design**: Premium travel website with dark gradient theme

## Recent Changes (December 31, 2025)
- Added newsletter subscription system with footer form
- Created newsletter_subscribers database table
- Admin panel Newsletter section for subscriber management
- API endpoints for subscribe/unsubscribe functionality
- Integrated Resend for sending newsletter emails
- Added "Send Newsletter" button on each tour card in admin panel
- Email templates with multi-language support (PL/EN/ES/PT)

## Previous Changes (December 15, 2025)
- Rebuilt admin panel with left sidebar navigation
- Added admin sections: Tours, Analytics, Homepage Media, Site Content
- Created database tables: site_settings, homepage_media, visit_metrics
- Implemented visit tracking for analytics
- Added CRUD operations for settings, media, and tours
- Bilingual support (Polish/English) for tours and site content

## Project Architecture

### Frontend (`client/src/`)
- **Pages**:
  - `Home.tsx` - Main landing page with tour showcase
  - `Tours.tsx` - Full tour listing page
  - `Admin.tsx` - Admin panel with sidebar navigation
  - `not-found.tsx` - 404 page

- **Components**:
  - `Navigation.tsx` - Sticky header with mobile menu and language toggle
  - `HeroSection.tsx` - Full-screen hero with CTA buttons
  - `AboutSection.tsx` - Company mission and stats
  - `Footer.tsx` - Footer with links, contact info

### Backend (`server/`)
- **API Routes** (`routes.ts`):
  - `GET /api/tours` - Get all tours
  - `GET /api/tours/:id` - Get single tour
  - `POST /api/admin/tours` - Create tour (auth required)
  - `PATCH /api/admin/tours/:id` - Update tour (auth required)
  - `DELETE /api/admin/tours/:id` - Delete tour (auth required)
  - `POST /api/admin/upload` - Upload images
  - `GET /api/settings` - Get site settings
  - `POST /api/admin/settings` - Update settings (auth required)
  - `GET /api/media` - Get homepage media
  - `POST /api/admin/media` - Add media (auth required)
  - `GET /api/admin/analytics` - Get visit metrics (auth required)
  - `POST /api/track` - Track page visit

- **Storage** (`storage.ts`):
  - DatabaseStorage class with PostgreSQL
  - CRUD operations for tours, settings, media, analytics

### Shared (`shared/`)
- **Schema** (`schema.ts`):
  - `tours` - Tour data with bilingual fields
  - `site_settings` - Key/value pairs for site content
  - `homepage_media` - Image management for homepage sections
  - `visit_metrics` - Daily visit tracking
  - `admin_users` - Admin authentication
  - `newsletter_subscribers` - Email subscriptions for tour updates

## Admin Panel
- **URL**: /admin
- **Password**: lisboa2024 (configurable via ADMIN_PASSWORD env var)
- **Sections**:
  - Tours (Wycieczki) - Manage tour listings
  - Newsletter - View and manage email subscribers
  - Analytics (Statystyki) - View visit statistics
  - Media (Zdjęcia) - Manage homepage images
  - Content (Treści) - Edit site text content

## Design System
- **Colors**: Blue primary (#215BCC), dark gradient backgrounds
- **Typography**: 
  - Headings: 'Playfair Display' (serif) for luxury
  - Body: 'Inter' (sans-serif) for readability
- **Components**: Shadcn UI with custom styling
- **Theme**: Dark mode with glass-morphism effects

## Key Features
1. **Bilingual Support**: Polish and English with toggle
2. **Tour Management**: Full CRUD in admin panel
3. **Image Upload**: Drag-and-drop image management
4. **Visit Analytics**: Track daily page views
5. **Content Editing**: Editable site text from admin
6. **Newsletter System**: Email subscription with admin management
7. **Responsive Design**: Mobile-first approach

## User Preferences
- Language: Polish primary, English secondary
- Design: Premium, luxury aesthetic
- Contact: +351 929361734, lisboabonitatours@gmail.com

## Development Notes
- Database uses snake_case (original_price) mapped to camelCase (originalPrice)
- Visit tracking fires on Home page load
- Images stored in attached_assets/uploads/
- Uses TanStack Query for data fetching
- Workflow "Start application" runs `npm run dev`
