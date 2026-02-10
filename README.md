# CBSE AI Study Copilot

Production-grade CBSE study assistant for Class 9-12 with strict chapter-grounded generation and hidden owner-only uploads.

## Features
- Dropdown-only class, subject, and chapter selection.
- Output modes: Summary, Mind map, Daily revision plan, Mock questions.
- Prompt enhancement layer that injects chapter metadata and key terms before model calls.
- Gemini integration with deterministic local fallback for reliability.
- Hidden code-gated upload flow (`Code` input unlocks upload panel only when exact code is entered).

## Run locally
```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

## Environment
Create `.env`:
```bash
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-1.5-flash
PORT=4000
```

If no Gemini key is configured, the API returns deterministic exam-structured outputs.
