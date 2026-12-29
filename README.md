# BriefReady — Evidence-First Requirement Intelligence

BriefReady transforms unstructured client messages into editable, evidence-backed project briefs for freelancers, developers, designers, and small teams.

## Core Rule

**Never invent requirements.**  
Every finding is classified into one of three explicit states:

1. **CONFIRMED** — Explicitly stated in the original request (with a programmatically verified exact quote) or supported by a recorded client clarification.
2. **UNCLEAR** — Mentioned, but its meaning, measurable scope, or concrete definition is not settled.
3. **MISSING** — An important project decision not yet specified.

All unresolved items remain visibly marked **"To be confirmed."**

## Features

- **Guest-First Experience** — No mandatory login. Local draft persistence with clear browser storage notice.
- **Editorial First-Time Onboarding** — Dismissible 3-step welcome dialog persisted locally.
- **Category Auto-Detection & Manual Mode** — 9 project categories with signal explanations and honest ambiguity prompts.
- **Live AI Pipeline + Strict Guardrails** — Server-side `/api/analyse` route supporting **Google Gemini API** (`GEMINI_API_KEY`) and **OpenAI API** (`OPENAI_API_KEY`) with `AbortController` timeouts, Zod schema validation, prompt-injection isolation, and programmatic quote verification.
- **Transparent Demo Mode** — Explicitly labelled local rule-based engine when no API key is configured or when previewing offline.
- **Evidence Inspector** — Click any requirement card to inspect the exact verified quote highlighted inside the original client message.
- **Vagueness & Omission Detection** — Flags subjective terms (`modern`, `simple`, `fast`, `ASAP`, etc.) and prioritised category-guided missing decisions.
- **Interactive Clarification Engine** — Record client answers, reclassify items (`Client Clarification` source), track history, and regenerate the brief without overwriting original requirements.
- **Editable 11-Section Project Brief** — Inline editing, add/remove/restore items, user notes, and full copy.
- **Multi-Format Output Generator** — Preview, edit, copy, and download:
  - WhatsApp Message (`.txt`)
  - Formal Email (`.txt`)
  - PDF Project Brief (rendered locally in-browser via `jsPDF`)
  - Developer Handoff (`.md`)

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Zod** for strict request and model-output validation
- **jsPDF** (dynamically imported) for browser-side PDF generation
- **Lucide React** icons
- **Bebas Neue + Inter + IBM Plex Mono** via `next/font/google`

## Setup & Local Development

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env.local` and set at least one server-side AI key:

```env
# Preferred provider: Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite

# Optional alternative provider: OpenAI API (used automatically if GEMINI_API_KEY is unset)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini

# Optional explicit override: "gemini" or "openai"
AI_PROVIDER=
```

> API keys are strictly server-side (`process.env`). Never expose them with `NEXT_PUBLIC_`.

3. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm start
```

## Privacy & Security

- Raw client requests are treated strictly as untrusted data inside `<CLIENT_REQUEST>...</CLIENT_REQUEST>` delimiters.
- BriefReady does not send raw client messages to application logs or analytics.
- Guest drafts are stored only in your browser's `localStorage`.
- Quotes that cannot be matched verbatim against the original source are never presented as verified evidence.
