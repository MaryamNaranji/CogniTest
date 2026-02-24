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
    dashboard.tsx     - Test selection & study mode dashboard
    practice.tsx      - Practice question interface with AI coaching
    profile.tsx       - Cognitive profile visualization with error pattern bars
    chat.tsx          - AI study assistant chat with streaming
  App.tsx             - Router setup
  lib/queryClient.ts  - API client and TanStack Query config

server/
  index.ts            - Express server entry point
  routes.ts           - All API endpoints
  storage.ts          - Database storage interface
  seed.ts             - Seed data for all 5 test types
  db.ts               - Database connection

shared/
  schema.ts           - Drizzle schema for all tables
  models/chat.ts      - Chat-related tables
```

## API Endpoints
- `GET /api/test-types` - List all test types
- `GET /api/test-types/:slug` - Get single test type
- `GET /api/questions/:testSlug/:section` - Get questions by test and section
- `POST /api/practice-sessions` - Create a practice session
- `GET /api/practice-sessions/:testSlug` - Get sessions for a test
- `POST /api/practice-sessions/:id/respond` - Submit answer
- `POST /api/ai/coaching` - Get AI coaching tip
- `POST /api/ai/explain` - Get AI explanation
- `POST /api/ai/chat` - Streaming AI chat

## Database Tables
- users, test_types, questions, practice_sessions, session_responses, conversations, messages

## Key Features
- 5 test types with seed questions
- 4 study modes: Learning, Exam, Pressure, Fatigue
- 8 error pattern categories for cognitive profiling
- Real-time AI coaching during practice
- AI explanations after answering
- Streaming AI chat assistant
- Session tracking with cognitive profile aggregation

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
