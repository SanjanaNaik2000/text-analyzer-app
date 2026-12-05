from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import analysis_router, auth_router

# Automatically create tables on startup if they don't exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Text Analyzer API",
    description=(
        "Full-stack engineering assignment API. Authenticates users via JWT, "
        "validates 10 text passages (150–250 words each), generates a combined AI analysis "
        "capped at <= 100 words using Google Gemini, and stores submission history."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(analysis_router.router)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}