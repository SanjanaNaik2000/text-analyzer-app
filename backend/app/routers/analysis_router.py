from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.ai_service import generate_combined_analysis
from app.auth import get_current_user
from app.database import get_db
from app.models import Submission, SubmissionItem, User
from app.schemas import AnalysisRequest, SubmissionOut, count_words

router = APIRouter(prefix="/api", tags=["Text Analysis"])


@router.post(
    "/analyze",
    response_model=SubmissionOut,
    status_code=status.HTTP_201_CREATED,
    summary="Analyze 10 text passages (150–250 words each)",
)
def analyze_texts(
    payload: AnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    analysis_text, analysis_wc = generate_combined_analysis(payload.texts)

    submission = Submission(
        user_id=current_user.id,
        analysis_text=analysis_text,
        analysis_word_count=analysis_wc,
    )
    db.add(submission)
    db.flush()  # Populate submission.id before creating child items

    for idx, text in enumerate(payload.texts, start=1):
        item = SubmissionItem(
            submission_id=submission.id,
            position=idx,
            content=text,
            word_count=count_words(text),
        )
        db.add(item)

    db.commit()
    db.refresh(submission)
    return submission


@router.get(
    "/history",
    response_model=list[SubmissionOut],
    summary="Retrieve past submissions and analyses for the logged-in user",
)
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submissions = (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id)
        .order_by(Submission.created_at.desc())
        .all()
    )
    return submissions


@router.get(
    "/history/{submission_id}",
    response_model=SubmissionOut,
    summary="Retrieve a specific past submission",
)
def get_submission_detail(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = (
        db.query(Submission)
        .filter(Submission.id == submission_id, Submission.user_id == current_user.id)
        .first()
    )
    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission not found.",
        )
    return submission