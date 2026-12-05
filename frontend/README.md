# Text Analyzer App

Clean, responsive React + TypeScript + Tailwind CSS frontend for multi-passage AI text analysis powered by a FastAPI backend.

## Features

- **Authentication**: Toggleable Login and Sign Up (`POST /auth/login`, `POST /auth/signup`) with `localStorage` token persistence and protected routes.
- **10-Passage Input Workspace**: 10 numbered textareas with real-time 150–250 word validation, inline messages, progress tracker, and a one-click **Fill Sample Text** helper.
- **AI Combined Analysis**: Submits all 10 passages to `POST /api/analyze` with Bearer authorization and displays `analysis_text` and the `analysis_word_count` badge.
- **Submission History**: Fetches past submissions from `GET /api/history`, lists previews with timestamps and word counts, and opens full inspection views with all 10 sorted original passages.

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

Ensure your FastAPI backend is running at `http://127.0.0.1:8000` (or the URL configured in `VITE_API_URL`) with CORS enabled for your Vite dev server origin.
