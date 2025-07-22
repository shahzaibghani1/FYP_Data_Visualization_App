from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema
from app.controllers import auth_controller


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup")
async def signup(
    user: auth_schema.AuthSignup,
    db: Session = Depends(get_db),
    background_tasks=BackgroundTasks(),
):
    return await auth_controller.signUp(user, db, background_tasks)
