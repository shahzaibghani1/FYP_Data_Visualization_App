from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema
from app.controllers import auth_controller
from fastapi.security import OAuth2PasswordRequestForm


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup")
async def signup(
    user: auth_schema.AuthSignup,
    background_tasks=BackgroundTasks(),
    db: Session = Depends(get_db),
):
    return await auth_controller.signUp(user, db, background_tasks)


@router.post("/signin")
async def signin(
    user: OAuth2PasswordRequestForm = Depends(),
    background_tasks=BackgroundTasks(),
    db: Session = Depends(get_db),
):
    return await auth_controller.signIn(user, db, background_tasks)


@router.post("/otp-verify")
async def verify_otp(
    user: auth_schema.AuthVerifyOTP,
    db: Session = Depends(get_db),
):
    return await auth_controller.verify_OTP(user, db)
