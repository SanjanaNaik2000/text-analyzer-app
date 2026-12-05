import re
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, field_validator


def count_words(text: str) -> int:
    return len(re.findall(r"\S+", text.strip()))


# --- Auth Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128, description="Minimum 6 characters")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_email: str


# --- Analysis Schemas ---
class AnalysisRequest(BaseModel):
    texts: list[str] = Field(
        ...,
        min_length=10,
        max_length=10,
        description="Exactly 10 text passages, each containing between 150 and 250 words.",
    )

    @field_validator("texts")
    @classmethod
    def validate_each_text_word_count(cls, texts: list[str]) -> list[str]:
        if len(texts) != 10:
            raise ValueError(f"Exactly 10 text passages are required (received {len(texts)}).")

        errors = []
        cleaned_texts = []
        for idx, raw_text in enumerate(texts, start=1):
            text = raw_text.strip()
            wc = count_words(text)
            if wc < 150 or wc > 250:
                errors.append(f"Text #{idx} has {wc} words (must be between 150 and 250 words).")
            cleaned_texts.append(text)

        if errors:
            raise ValueError(" | ".join(errors))
        return cleaned_texts


class SubmissionItemOut(BaseModel):
    position: int
    content: str
    word_count: int

    model_config = {"from_attributes": True}


class SubmissionOut(BaseModel):
    id: int
    analysis_text: str
    analysis_word_count: int
    created_at: datetime
    items: list[SubmissionItemOut]

    model_config = {"from_attributes": True}