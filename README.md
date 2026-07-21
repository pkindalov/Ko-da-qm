<p align="center">
  <img src="public/logoEN.png" alt="Ко-да-ям logo" width="120" />
</p>

<h1 align="center">Ко-да-ям <span style="font-weight:normal">(What-to-eat)</span></h1>

<p align="center">
  <em>Smart meal planning. Only recipes you can eat.</em><br/>
  A recipe & meal-planning app built for people with allergies, intolerances, and picky taste buds.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.5-3178c6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20Edge%20Functions-3ecf8e?logo=supabase&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Tested%20with-Vitest-6e9f18?logo=vitest&logoColor=white" />
</p>

---

## What is this?

**Ко-да-ям** ("what-should-I-eat" in Bulgarian) solves a very specific, very annoying problem: *"I have food allergies / dislikes / random ingredients at home, and I have no idea what to actually cook."*

Instead of scrolling through recipe blogs and manually checking every ingredient against your allergy list, you:

1. Tell the app what's in your fridge.
2. Tell it once what you're allergic to or dislike.
3. Get recipe suggestions — from your own recipe box, the community, or AI — that are **guaranteed to never include the wrong ingredient**.

It's a full-stack app (React frontend + Supabase backend) with real auth, a Postgres database with row-level security, and AI-generated recipes/meal plans via Google Gemini.

## Screenshots

### Landing & Auth

| Landing page | Features | How it works |
|---|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Features](docs/screenshots/features.png) | ![How it works](docs/screenshots/how-it-works.png) |

| Login | Register |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

### Home, Fridge & Recipes

| Home dashboard |
|---|
| ![Home](docs/screenshots/home.png) |

| Fridge (closed) | Fridge (open) |
|---|---|
| ![Fridge closed](docs/screenshots/fridge1.png) | ![Fridge open](docs/screenshots/fridge2.png) |

| AI recipe suggestions (Gemini) | Recipe collection |
|---|---|
| ![AI suggestions](docs/screenshots/search_with_gemini.png) | ![Recipes](docs/screenshots/recipes.png) |

### Weekly Planner

| Empty planner | Filled by Gemini | Full week, filled |
|---|---|---|
| ![Planner empty](docs/screenshots/planner_empty.png) | ![Planner with Gemini](docs/screenshots/planner_with_gemini.png) | ![Planner full week](docs/screenshots/planner_with_gemini_full.png) |

### Cookbook & PDF Export

| Pick recipes for your book | Typeset PDF editor |
|---|---|
| ![Cookbook selection](docs/screenshots/cookbook_select_recipes.png) | ![Cookbook editor](docs/screenshots/cookbook_editor.png) |

📄 **[Download a sample exported cookbook (PDF)](docs/demo_cookbook.pdf)** — generated directly from the Cookbook editor above: cover page, index, and one typeset page per recipe with ingredients and numbered steps.

### Community & Profile

| Community feed | Products (preferences & allergies) | Profile |
|---|---|---|
| ![Feed](docs/screenshots/feed.png) | ![Products](docs/screenshots/products.png) | ![Profile](docs/screenshots/profile.png) |

## Key Features

- 🧊 **Smart fridge** — track what ingredients you actually have at home; the app cross-references them against your preferences automatically.
- 🚫 **Allergy & dislike safety net** — set your allergies and disliked ingredients once in your profile; every recipe suggestion (yours, the community's, or AI's) is filtered against them.
- 🤖 **AI recipe suggestions** — generate recipes from what's in your fridge using Google Gemini (via a Supabase Edge Function), with a fallback to TheMealDB, filterable by difficulty.
- 📅 **Weekly meal planner** — a 7-day × breakfast/lunch/dinner grid you can fill manually with your own/favorite recipes, or ask Gemini to auto-fill a whole week (or a single meal type) at once. Generates a shopping list from the plan.
- 📖 **Personal cookbook & PDF export** — pick your recipes (or just favorites), preview them as a flipbook, and export a print-ready PDF cookbook with `@react-pdf/renderer`.
- 🌍 **Community feed & public profiles** — make recipes public, follow other users, browse recipes from people you follow, and favorite community recipes.
- 🔔 **Notifications** — get notified on follows and favorites, with an unread badge and read/unread management.
- 🌐 **Bilingual (BG/EN)** — the whole app, including AI prompts and generated content, is fully localized in Bulgarian and English.
- 🎨 **Theming** — light, dark, and "cool" themes via an in-app Tweaks panel; preferences persist in local storage.
- 🔐 **Full auth flow** — register, log in, forgot/reset password, disable or permanently delete account — all backed by Supabase Auth.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 19 + TypeScript, built with Vite |
| Routing | React Router v7 |
| Data fetching / caching | TanStack Query |
| Backend | Supabase (Postgres, Auth, Row-Level Security, Edge Functions) |
| AI | Google Gemini (`gemini-2.5-flash-lite`) called from Supabase Edge Functions |
| PDF generation | `@react-pdf/renderer` |
| Notifications/toasts | Sonner |
| Styling | Hand-written CSS with design tokens (custom properties) — see `DESIGN_SYSTEM.md` |
| Testing | Vitest + React Testing Library + jsdom |
| Deployment | Vercel (SPA rewrites + security headers, see `vercel.json`) |

## Project Structure

```
src/
  app/            # App shell, sidebar, bottom nav, layout
  features/       # One folder per feature (feature-based architecture)
    auth/         # Login, register, password reset
    home/         # Dashboard / stats
    fridge/       # Fridge items + AI/MealDB recipe suggestions
    recipes/      # Personal recipe CRUD, favorites
    products/     # Preference database (liked/disliked/allergic)
    planner/      # Weekly meal planner + AI auto-fill + shopping list
    cookbook/     # Recipe selection + PDF export
    feed/         # Community feed from followed users
    profile/      # Account settings, dietary prefs, danger zone
    userProfile/  # Public profile pages, follow/unfollow
    notifications/# Notification bell & center
    landing/      # Marketing pages (landing, features, how-it-works)
  shared/         # Design tokens, i18n, shared hooks/components/utils
  lib/            # Supabase client setup
supabase/
  functions/      # Edge functions: gemini-recipes, gemini-planner, translate-recipe
  migrations/     # SQL migrations (schema history)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ and npm
- A free [Supabase](https://supabase.com/) project
- A free [Google Gemini API key](https://aistudio.google.com/app/apikey) (only needed if you want AI recipe/planner features to work)
- The [Supabase CLI](https://supabase.com/docs/guides/cli) (only needed to deploy the Edge Functions / run migrations)

### 1. Clone & install

```bash
git clone <this-repo-url>
cd Ko-da-qm
npm install
```

### 2. Configure environment variables

Copy the example env file and fill in your Supabase project's credentials:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Both values are in your Supabase project's **Settings → API** page.

### 3. Set up the database

Push the migrations in `supabase/migrations/` to your Supabase project (via the Supabase CLI):

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

This creates the `users`, `fridge_items`, `recipes`, `products`, `notifications`, and `follows` tables with row-level security already configured.

### 4. Deploy the Edge Functions (optional, for AI features)

The Gemini API key is kept server-side as a Supabase secret — **never** put it in a frontend `.env` file.

```bash
supabase secrets set GEMINI_API_KEY=your-gemini-key
supabase functions deploy gemini-recipes
supabase functions deploy gemini-planner
supabase functions deploy translate-recipe
```

Without this step, the app still works — AI-generated recipes/plans and on-the-fly translation just won't be available.

### 5. Run the app locally

```bash
npm run dev
```

Open `http://localhost:5173`, register an account, and start adding fridge items.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally (`http://localhost:4173`) |
| `npm run test` | Run the Vitest test suite |
| `npm run test:ui` | Run Vitest with its interactive UI |

## Testing

Tests are written with Vitest + React Testing Library, focused on component behavior (what the user sees/does) rather than implementation details.

```bash
npm run test
```

## Deployment

The app is a static SPA (Vite build) intended for [Vercel](https://vercel.com/):

- `vercel.json` rewrites all routes to `index.html` (client-side routing) and sets security headers (CSP, `X-Frame-Options: DENY`, etc.).
- The CSP explicitly allows Supabase, Google Fonts, TheMealDB, and Ko-fi (used for an optional donations widget).
- Deploying just needs the two `VITE_SUPABASE_*` env vars configured in your Vercel project settings — the Gemini key is a Supabase secret, not a Vercel one.

## License

No license file is currently included in this repository — all rights reserved by default. Add a `LICENSE` file if you'd like to open it up under a specific license (e.g. MIT).
