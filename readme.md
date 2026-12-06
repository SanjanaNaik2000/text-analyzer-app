# Text Analyzer App

A full-stack AI web application that authenticates users, accepts **10 structured text passages (150–250 words each)**, generates a unified AI synthesis strictly capped at **$\le 100$ words** using Google Gemini, and persists every submission in PostgreSQL for historical review.

---

## Live Deployments & Repository

* **Live Web Application (Frontend — Vercel):** [https://text-analyzer-app-eight.vercel.app](https://text-analyzer-app-eight.vercel.app)
* **Live Interactive API Docs (Backend Swagger UI — Render):** [https://text-analyzer-app-7agb.onrender.com/docs](https://text-analyzer-app-7agb.onrender.com/docs)
* **Source Code (GitHub Repository):** [https://github.com/SanjanaNaik2000/text-analyzer-app](https://github.com/SanjanaNaik2000/text-analyzer-app)

> **Cold-Start Note:** The backend is hosted on Render's free tier and automatically spins down after 15 minutes of inactivity. The initial API request after an idle period may take **30–50 seconds** while the server wakes up.

---

## Key Features

1. **JWT Authentication & Protected Routes**
   * User registration (`POST /auth/signup`) and login (`POST /auth/login`) with `bcrypt` password hashing and Bearer JWT session tokens.
   * Protected dashboard and history views requiring valid authentication.
2. **10-Passage Input Dashboard with Live Validation**
   * Exactly 10 numbered text inputs (`Text 1` through `Text 10`).
   * Real-time word counters per passage with color-coded status indicators (`150–250 words`) and inline validation messages.
   * Submit button remains disabled until all 10 passages satisfy the 150–250 word constraint.
   * Built-in **Fill Sample Text** helper button to populate 10 valid passages for instant testing.
3. **Combined AI Analysis ($\le 100$ Words Enforced)**
   * Evaluates all 10 passages together via Google Gemini (`gemini-3.5-flash-lite`) to extract overarching themes, overall tone, and key takeaways.
   * Enforces the $\le 100$-word ceiling both via prompt instructions and a deterministic server-side Python word-truncation safeguard (`enforce_word_limit`).
4. **Persistent Submission History**
   * Stores every batch and its 10 individual passages in PostgreSQL (`users`, `submissions`, and `submission_items` tables).
   * Interactive **Past Submissions** sidebar displaying timestamps, output word counts, full analysis text, and all 10 original passages in order.

---

## Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy ORM, Pydantic v2 |
| **Database** | PostgreSQL (hosted on Neon) |
| **AI Integration** | Google GenAI SDK (`gemini-3.5-flash-lite`) |
| **Authentication** | `passlib[bcrypt]` password hashing, `python-jose` (HS256 JWT) |
| **Hosting** | Vercel (Frontend), Render (Backend), Neon (Database) |

---

## Project Structure

```text
text-analyzer-app/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app initialization, CORS, Swagger metadata
│   │   ├── config.py            # Environment settings via pydantic-settings
│   │   ├── database.py          # SQLAlchemy engine and session management
│   │   ├── models.py            # Normalized ORM models (User, Submission, SubmissionItem)
│   │   ├── schemas.py           # Request/response schemas & 150–250 word validation
│   │   ├── auth.py              # Password hashing & JWT creation/verification
│   │   ├── ai_service.py        # Gemini API integration & <= 100-word enforcement
│   │   └── routers/
│   │       ├── auth_router.py   # /auth/signup, /auth/login, /auth/token
│   │       └── analysis_router.py # /api/analyze, /api/history
│   ├── schema.sql               # Standalone PostgreSQL DDL schema
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Backend environment variable template
├── frontend/
│   ├── src/
│   │   ├── components/          # AuthView, DashboardView, HistorySidebar, Navbar, etc.
│   │   ├── context/             # AuthContext for JWT state & route protection
│   │   ├── data/                # Sample 150–250 word passages
│   │   ├── lib/                 # API client & word count helpers
│   │   ├── types/               # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example             # Frontend environment variable template
├── .gitignore
└── README.md
```

---

## Database Schema

The PostgreSQL database uses three normalized tables with foreign-key cascading deletes (full DDL available in `backend/schema.sql`):

* **`users`**: `id` (PK), `email` (unique), `password_hash`, `created_at`
* **`submissions`**: `id` (PK), `user_id` (FK $\rightarrow$ `users.id`), `analysis_text`, `analysis_word_count` (`CHECK <= 100`), `created_at`
* **`submission_items`**: `id` (PK), `submission_id` (FK $\rightarrow$ `submissions.id`), `position` (`1..10`), `content`, `word_count` (`CHECK BETWEEN 150 AND 250`)

---

## API Endpoints

Interactive documentation is available at `/docs` (Swagger UI) and `/redoc`.

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | No | Service health check |
| `POST` | `/auth/signup` | No | Register a new user and return a JWT |
| `POST` | `/auth/login` | No | Authenticate an existing user and return a JWT |
| `POST` | `/api/analyze` | Bearer JWT | Validate 10 texts (150–250 words), run Gemini analysis ($\le 100$ words), and save to DB |
| `GET` | `/api/history` | Bearer JWT | Retrieve all past submissions and passages for the current user |
| `GET` | `/api/history/{id}` | Bearer JWT | Retrieve a single submission by ID |

---

## Local Setup Instructions

### Prerequisites
* **Python 3.12+**
* **Node.js 18+** and `npm`
* A **PostgreSQL** database URL (e.g., Neon or local Postgres)
* A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone the Repository
```bash
git clone https://github.com/SanjanaNaik2000/text-analyzer-app.git
cd text-analyzer-app
```

### 2. Start the FastAPI Backend
```bash
cd backend
python -m venv venv

# Activate virtual environment:
# Windows (PowerShell):
.\venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example`:
```env
DATABASE_URL=postgresql://user:password@your-postgres-host/dbname?sslmode=require
JWT_SECRET_KEY=replace-with-a-long-random-secret-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
GEMINI_API_KEY=your-google-gemini-api-key
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Run the backend server (tables are created automatically on startup):
```bash
uvicorn app.main:app --reload
```
The API will be available at `http://127.0.0.1:8000` and Swagger UI at `http://127.0.0.1:8000/docs`.

### 3. Start the React Frontend
Open a second terminal at the project root:
```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://127.0.0.1:8000
```

Run the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Assumptions & Engineering Decisions

1. **Deterministic Word Counting:** Words are counted consistently across both the TypeScript frontend and Python backend by splitting on non-whitespace tokens (`\S+`) after trimming leading/trailing whitespace.
2. **Dual-Layer Output Cap ($\le 100$ Words):** Large language models can occasionally exceed soft word-count instructions in prompts. The backend instructs Gemini to target $\le 90$ words and then runs `enforce_word_limit()` in Python to guarantee the stored and returned summary never exceeds 100 words.
3. **Server-Side AI Key Isolation:** All calls to the Google Gemini API happen exclusively on the FastAPI backend so `GEMINI_API_KEY` is never exposed in the client bundle.
4. **Database Auto-Migration:** SQLAlchemy executes `Base.metadata.create_all(bind=engine)` at startup for seamless cloud provisioning, while `backend/schema.sql` provides the standalone DDL with explicit `CHECK` constraints for database auditing.