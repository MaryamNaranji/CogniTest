# CogniTest - AI-Powered Test Preparation Platform

## Overview
CogniTest is a comprehensive AI-powered test preparation platform covering SAT, ACT, GRE, MCAT, and TOEFL. It features "Cognitive Twin" technology that creates a digital model of how students think, learns their error patterns, predicts mistakes, and adapts practice sessions. The platform uses OpenAI integration via Replit AI Integrations.

## Project Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js with API routes
- **Database**: PostgreSQL (Neon-backed via Replit)
- **AI**: OpenAI via Replit AI Integrations (no user API key needed)
- **ORM**: Drizzle ORM

## Structure
```
client/src/
  pages/
    landing.tsx       - Marketing landing page with hero, features, pricing, testimonials, video
    login.tsx         - User login page
    signup.tsx        - Multi-step signup: account → plan → payment
    dashboard.tsx     - Test selection & study mode dashboard (protected)
    practice.tsx      - Practice question interface with AI coaching (protected)
    mock-exam.tsx     - Full mock exam with real test conditions (protected)
    profile.tsx       - Cognitive profile visualization with error pattern bars (protected)
    chat.tsx          - AI study assistant chat with streaming (protected)
    checkout.tsx      - Secure subscription checkout with PayPal
  hooks/
    use-auth.tsx      - Auth context provider + useAuth hook
  components/
    PayPalButton.tsx  - PayPal SDK button component (DO NOT MODIFY)
    seo.tsx           - SEO hook and JSON-LD component
  App.tsx             - Router setup with AuthProvider + ProtectedRoute
  lib/queryClient.ts  - API client and TanStack Query config

server/
  index.ts            - Express server entry point + session middleware
  routes.ts           - All API endpoints + auth routes + security headers
  paypal.ts           - PayPal SDK integration (DO NOT MODIFY)
  storage.ts          - Database storage interface
  seed.ts             - Seed data for all 5 test types
  dynamic-questions.ts - AI dynamic question generation with test-specific configs
  generate-questions.ts - Batch question generation scripts
  db.ts               - Database connection

shared/
  schema.ts           - Drizzle schema for all tables
  mockExamConfig.ts   - Real test specifications for mock exams (sections, question counts, time limits)
  models/chat.ts      - Chat-related tables
```

## API Endpoints

### Auth (public)
- `POST /api/auth/signup` - Create account (email, name, password)
- `POST /api/auth/login` - Login (email, password)
- `POST /api/auth/logout` - Destroy session
- `GET /api/auth/me` - Get current user (401 if not logged in)
- `POST /api/auth/activate-subscription` - Activate plan after PayPal payment (auth required)

### Public
- `GET /api/test-types` - List all test types
- `GET /api/test-types/:slug` - Get single test type
- `GET /api/questions/:testSlug/:section` - Get questions by test and section

### Protected (auth required)
- `POST /api/practice-sessions` - Create a practice session
- `GET /api/practice-sessions/:testSlug` - Get sessions for a test
- `POST /api/practice-sessions/:id/respond` - Submit answer
- `POST /api/ai/coaching` - Get AI coaching tip
- `POST /api/ai/explain` - Get AI explanation
- `POST /api/ai/chat` - Streaming AI chat

### Mock Exam (auth required)
- `POST /api/mock-exams` - Create a new mock exam
- `GET /api/mock-exams/:testSlug` - List mock exams for a test
- `GET /api/mock-exams/:id/detail` - Get mock exam details
- `POST /api/mock-exams/generate-section` - Generate questions for a section (up to 80)
- `POST /api/mock-exams/:id/respond` - Submit answer in mock exam
- `POST /api/mock-exams/:id/complete-section` - Complete a section with results
- `POST /api/mock-exams/:id/complete` - Mark mock exam as completed

### PayPal
- `GET /paypal/setup` - Get PayPal client token
- `POST /paypal/order` - Create PayPal order
- `POST /paypal/order/:orderID/capture` - Capture PayPal payment
- `POST /api/subscriptions` - Record subscription after payment

## Database Tables
- users, test_types, questions, practice_sessions, session_responses, subscriptions, conversations, messages, mock_exams, mock_exam_responses

## Authentication System
- **Session-based auth** using express-session + connect-pg-simple (PostgreSQL session store)
- **Password hashing** with bcryptjs (10 rounds)
- **Multi-step signup flow**: Account details → Plan selection → PayPal payment (with skip option)
- **Protected routes**: Dashboard, Practice, Mock Exam, Profile, Chat require login (both frontend and API)
- **AuthProvider context** wraps the app, useAuth hook for user state
- SESSION_SECRET required in production (fails fast if missing)

## Key Features
- 5 test types with 700+ stored AI-generated practice questions across all sections
- **Full Mock Exams**: Complete test simulations replicating real test conditions
  - Real question counts per section (e.g., SAT: 54 R&W + 44 Math = 98 total)
  - Countdown timers matching real test time limits per section
  - Auto-submit when time expires
  - Section breaks mirroring real test schedule
  - Multi-section flow with section-by-section results
  - 100+ unique exams via dynamic AI question generation + stored question bank
- Dynamic question generation: AI creates fresh questions on-the-fly, ensuring unlimited unique exams
- AI question generation system (server/generate-questions.ts, server/dynamic-questions.ts) for expanding the question bank
- Questions closely mirror real test formats (SAT, ACT, GRE, MCAT, TOEFL) in style, difficulty, and content
- 4 study modes: Learning, Exam, Pressure, Fatigue
- 8 error pattern categories for cognitive profiling
- Real-time AI coaching during practice
- AI explanations after answering
- Streaming AI chat assistant
- Session tracking with cognitive profile aggregation
- User signup/login with subscription payment flow

## Mock Exam Specifications (shared/mockExamConfig.ts)
- **SAT**: 2 sections (R&W: 54q/64min, Math: 44q/70min), 98 total, 134 min
- **ACT**: 4 sections (English: 75q/45min, Math: 60q/60min, Reading: 40q/35min, Science: 40q/35min), 215 total, 175 min
- **GRE**: 3 sections (AW: 2q/30min, Verbal: 27q/41min, Quant: 27q/47min), 56 total, 118 min
- **MCAT**: 4 sections (Chem/Phys: 59q/95min, CARS: 53q/90min, Bio/Biochem: 59q/95min, Psych/Soc: 59q/95min), 230 total, 375 min
- **TOEFL**: 4 sections (Reading: 20q/35min, Listening: 28q/36min, Speaking: 4q/16min, Writing: 2q/29min), 54 total, 116 min

## Payment System
- **PayPal Integration** via Replit PayPal blueprint (server/paypal.ts - DO NOT MODIFY)
- Supports PayPal, credit/debit cards, Apple Pay, Google Pay (all via PayPal SDK)
- Checkout page at `/checkout?plan=starter|pro|elite`
- Subscription records stored in `subscriptions` table
- PayPal credentials stored as environment secrets (PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET)
- Graceful degradation when PayPal credentials not configured

## Security
- Security headers: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Permissions-Policy
- Session-based authentication with httpOnly cookies
- Password hashing with bcryptjs
- Server-side auth middleware on protected API routes
- PayPal handles all payment data (PCI DSS compliant) — no card details stored
- Server-side Zod validation on all inputs
- Environment secrets never exposed to frontend
- SESSION_SECRET required in production

## Support Center (/support)
- **Public page** — no login required
- **Three AI support tiers**:
  - Tier 1 General Support: account setup, subscriptions, navigation, how-to questions
  - Tier 2 Technical Support: login failures, payment errors, app bugs, performance issues
  - Tier 3 Advanced Technical Support: complex bugs, data recovery, escalated cases
- Each tier opens a streaming AI chat powered by `/api/support/chat` (public POST endpoint, no auth)
- Tier-specific system prompts guide the AI to handle appropriate issues
- Contact section: phone **1-571-238-2689**, email **info@n-aitech.com**
- Mini footer with links to Privacy Policy and Terms of Service

## Legal Pages
- `/privacy` — Privacy Policy page (public)
- `/terms` — Terms of Service page (public)

## Footer Links (landing.tsx)
All footer links are now clickable `<a>` tags:
- Tests: SAT/ACT/GRE/MCAT/TOEFL Prep → `/#tests`
- Platform: Features → `/#features`, Pricing → `/#pricing`, Testimonials → `/#testimonials`, Free Trial → `/try`, Sign Up → `/signup`
- Support: Help Center → `/support`, Contact Us → `/support#contact`, Privacy Policy → `/privacy`, Terms of Service → `/terms`
- Contact info displayed in footer brand column: 1-571-238-2689 and info@n-aitech.com

## SEO Optimization
- **Per-page dynamic titles** via `useSEO` hook (client/src/components/seo.tsx)
- **Meta tags**: description, keywords, Open Graph, Twitter Cards on every page
- **Structured data**: JSON-LD (WebApplication schema) on landing page
- **Sitemap**: Auto-generated at `/sitemap.xml` with all pages, priorities, and change frequencies
- **robots.txt**: Served at `/robots.txt` allowing all crawlers with sitemap reference
- **Canonical URLs**: Set per page to avoid duplicate content
- **Semantic HTML**: Proper heading hierarchy, lang attribute, theme-color meta

## Generated Assets
- Hero background image
- 3 student testimonial portraits
- Cognitive twin visualization
- Dashboard preview image
- App demo video
