from fastapi import HTTPException, status
from google import genai
from app.config import settings
from app.schemas import count_words

client = genai.Client(api_key=settings.GEMINI_API_KEY)


def enforce_word_limit(text: str, max_words: int = 100) -> tuple[str, int]:
    """Programmatically guarantees the output never exceeds max_words."""
    words = text.strip().split()
    if len(words) <= max_words:
        cleaned = " ".join(words)
        return cleaned, len(words)

    truncated = " ".join(words[:max_words]).rstrip(",;:-")
    if not truncated.endswith((".", "!", "?")):
        truncated += "."
    return truncated, count_words(truncated)


def generate_combined_analysis(texts: list[str]) -> tuple[str, int]:
    formatted_passages = "\n\n".join(
        f"--- Passage {i} ---\n{text}" for i, text in enumerate(texts, start=1)
    )

    prompt = (
        "Analyze the following 10 text passages together as a single cohesive corpus. "
        "Identify the overarching themes, overall tone, and key takeaways.\n\n"
        "CRITICAL CONSTRAINT: Your entire response MUST be 90 words or fewer, written as a clear, "
        "concise paragraph without bullet points or introductory filler.\n\n"
        f"{formatted_passages}"
    )

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )
        raw_output = (response.text or "").strip()
        if not raw_output:
            raise ValueError("Empty response received from Gemini.")
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service failed to generate analysis: {str(exc)}",
        )

    return enforce_word_limit(raw_output, max_words=100)