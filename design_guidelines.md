# Design Guidelines: Premium Tour Operator Website

## Design Approach

**Reference-Based Approach:** Drawing inspiration from premium travel platforms (Airbnb, Booking.com) with elevated luxury positioning. The design emphasizes visual storytelling, emotional connection to destinations, and trust-building through high-quality imagery and social proof.

**Core Principles:**
- Premium positioning through refined visual hierarchy
- Destination-driven imagery that evokes wanderlust
- Seamless browsing experience for tour discovery
- Trust-building through testimonials and ratings

## Typography System

**Font Selection:** Google Fonts via CDN
- Primary: 'Playfair Display' (serif) for headings - conveys luxury and elegance
- Secondary: 'Inter' (sans-serif) for body text - modern, clean readability

**Hierarchy:**
- Hero Headline: text-5xl lg:text-7xl, font-bold, tracking-tight
- Section Headings: text-3xl lg:text-4xl, font-semibold
- Tour Titles: text-xl lg:text-2xl, font-semibold
- Body Text: text-base lg:text-lg, font-normal, leading-relaxed
- Pricing: text-2xl lg:text-3xl, font-bold
- Testimonial Text: text-lg, italic, leading-loose

## Layout System

**Spacing Scale:** Tailwind units of 4, 6, 8, 12, 16, 20, 24
- Section vertical padding: py-16 lg:py-24
- Component spacing: gap-8 lg:gap-12
- Card padding: p-6 lg:p-8
- Container max-width: max-w-7xl

**Grid System:**
- Tour cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Testimonials: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Featured tours: grid-cols-1 lg:grid-cols-2

## Page Structure & Sections

### 1. Navigation Header
- Sticky navigation with blur backdrop
- Logo left, navigation center, CTA button right
- Hamburger menu for mobile
- Links: Home, Tours, Private Tours, About, Contact
- Prominent "Book Now" CTA button with backdrop-blur

### 2. Hero Section
- Full-viewport height (h-screen)
- Large hero image showing Portuguese coastal scenery/luxury travel
- Centered content with glass-morphism overlay card
- Hero headline: "Unforgettable experiences, exclusive journeys"
- Subheading describing premium Portugal tours
- Primary CTA: "Explore Tours" and secondary "Private Tours"
- Scroll indicator at bottom

### 3. Featured Tours Grid
- Section heading: "Our Signature Experiences"
- 3-column responsive grid of tour cards
- Each card includes:
  - Large image (aspect-ratio: 4/3)
  - Tour category badge (overlay top-right)
  - Star rating display (5-star system with filled/empty stars)
  - Tour title
  - Price (large, prominent) with "from €" prefix
  - Sale badge for discounted tours
  - "View Details" button
  - Quick View icon button (eye icon)

### 4. Tour Categories Showcase
- Three category sections: Van Tours, Walking Tours, Private Tours
- Each category with:
  - Large section heading
  - 2-column asymmetric grid (varying image sizes)
  - Hover overlay with tour name
  - "View All [Category]" link

### 5. About/Mission Section
- 2-column layout (image + content)
- Heading: "Luxury, adventure, and unique moments tailored to you"
- Mission statement and company values
- Trust indicators: "100+ Tours", "5-Star Rated", "Expert Guides"
- Multiple landscape images in collage layout

### 6. Client Testimonials
- Section heading: "We don't like to brag, but we're changing the game"
- 3-column grid of testimonial cards
- Each testimonial card:
  - Large quotation mark decoration
  - Testimonial text in italic
  - Client name and 5-star rating
  - Clean card with subtle border

### 7. Logo Strip
- Partner/certification logos
- Grayscale filter with opacity
- Horizontal scroll on mobile, grid on desktop

### 8. Footer
- Multi-column layout (About, Quick Links, Contact, Newsletter)
- Social media icons (Facebook, Instagram, Phone, Email)
- Newsletter signup form
- Copyright and legal links
- Trust badges placement

## Component Library

### Tour Card Component
- Image container with overflow-hidden and rounded corners (rounded-lg)
- Category badge (absolute positioned, top-right)
- Content section with p-6
- Rating stars (Heroicons star icons)
- Title, description, price layout
- CTA button at bottom
- Hover effect: subtle scale transform and shadow elevation

### Testimonial Card
- Padding: p-8
- Border: subtle 1px border
- Rounded: rounded-xl
- Quote icon at top
- Italic testimonial text
- Author name and rating at bottom
- Background: subtle glass-morphism effect

### Category Section Card
- Variable height images (masonry-style)
- Dark overlay on hover (opacity transition)
- Centered title text appears on hover
- Smooth transitions (duration-300)

### CTA Buttons
- Primary: backdrop-blur with semi-transparent background, px-8 py-4, rounded-full, font-semibold
- Secondary: border variant with transparent background
- Hover: slight scale and shadow enhancement

## Icons
- **Heroicons** via CDN
- Star icons for ratings (solid and outline variants)
- UI icons: menu, close, arrow-right, phone, email, location
- Social icons: Facebook, Instagram

## Images

**Hero Image:**
- Full-width background image showing Portuguese coastline with luxury car/van
- High-quality, professional photography
- Image positioned to show both landscape and vehicle
- Overlay gradient from bottom for text readability

**Tour Card Images:**
- Aspect ratio: 4:3
- High-resolution destination photos
- Various Portugal locations: Sintra palaces, Arrábida coast, Lisbon streets, Fátima sanctuary
- Each image should evoke the tour experience

**Category Showcase Images:**
- Mix of landscape and portrait orientations
- Authentic tour moments: groups exploring, wine tasting, scenic viewpoints
- Van/vehicle shots showing premium transport

**About Section Images:**
- Collage of 4-6 images showing tours, guides, happy clients
- Mix of wide and square formats

## Animations

**Minimal, purposeful animations only:**
- Hero section: gentle fade-in for headline and CTA on page load
- Cards: subtle hover lift (translateY -4px) with shadow increase
- Scroll reveal: sections fade in on viewport entry (intersection observer)
- Navigation: smooth backdrop blur on scroll
- NO scroll-triggered parallax or excessive motion

## Accessibility

- All interactive elements have min-height: 44px
- Star ratings include aria-label with numerical value
- Images include descriptive alt text
- Form inputs have associated labels
- Focus states clearly visible on all interactive elements
- Sufficient contrast ratios maintained throughout
- Semantic HTML structure (header, nav, main, section, footer)