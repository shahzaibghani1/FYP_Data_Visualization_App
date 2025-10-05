from fastapi import APIRouter, Depends, BackgroundTasks, Security
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema
from app.controllers import auth_controller
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

bearer_scheme = HTTPBearer()
router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup")
async def signup(
    user: auth_schema.AuthSignup,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    data = await auth_controller.signUp(user, db, background_tasks)
    return JSONResponse(
        content=data,
        status_code=status.HTTP_201_CREATED,
        background=background_tasks)


@router.post("/signin")
async def signin(
    user: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    return await auth_controller.signIn(user, db)

@router.post("/signinwithgoogle")
async def signinwithGoogle(
    user: auth_schema.AuthSigninwithGoogle,
    db: AsyncSession = Depends(get_db),
):
    return await auth_controller.signInWithGoogle(user, db)


@router.post("/otp-verify")
async def verify_otp(
    user: auth_schema.AuthVerifyOTP,
    db: AsyncSession = Depends(get_db),
):
    return await auth_controller.verify_OTP(user, db)


@router.post("/email-verify")
async def email_verify(
    user: auth_schema.AuthVerifyEmail,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    data = await auth_controller.verify_email(user, db, background_tasks)
    return JSONResponse(
        content=data,
        status_code=status.HTTP_200_OK,
        background=background_tasks)


@router.post("/reset-password")
async def reset_password(user: auth_schema.AuthResetPassword, db: AsyncSession = Depends(get_db),  token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await auth_controller.reset_password(user, db, token)


@router.post("/resend-otp")
async def resend_otp(user: auth_schema.AuthResendOTP, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    data = await auth_controller.resend_otp(user, db, background_tasks)
    return JSONResponse(content=data, status_code=status.HTTP_200_OK, background=background_tasks)
