import random
from fastapi import BackgroundTasks, status, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.models import user_model, otp_model
from app.models.user_model import User
from operator import itemgetter
from app.utils.bcrypt_package import hash_password, verify_password
from app.utils.model_to_dict import model_to_dict
from datetime import datetime, timedelta, timezone
from app.utils.send_email import send_otp_email

from app.utils import validate_text
from app.utils.APIresponse import APIresponse, APIresponseDetail
from fastapi import HTTPException
from app.utils.generate_otp import generate_and_save_otp
from fastapi.security import OAuth2PasswordRequestForm
from app.utils.auth_utils import verify_password, create_access_token, get_password_hash
from app.config.jwt_config import settings


async def signUp(user, db: Session, background_tasks: BackgroundTasks):
    try:
        data = user.model_dump()
        name, email, password = itemgetter("name", "email", "password")(data)

        # Check if email exists
        if db.query(User).filter(User.email == email.lower()).first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=APIresponseDetail(
                    None,
                    "Account Already Exist. Login to Continue",
                    status.HTTP_409_CONFLICT,
                ),
            )

        # Create new user
        encrypted_password = hash_password(password)
        new_user = user_model.User(
            name=name, email=email.lower(), password=encrypted_password
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        # Generate and store OTP
        otp = await generate_and_save_otp(new_user.id, "verify", db)

        # Add background task
        background_tasks.add_task(send_otp_email, email, otp)

        return JSONResponse(
            content={
                "detail": {
                    "msg": "Registered Successfully, Please Verify your account",
                    "data": {"user_id": new_user.id},
                    "status": 200,
                }
            },
            status_code=status.HTTP_201_CREATED,
            background=background_tasks,
        )
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during registration: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )


async def signIn(
    user: OAuth2PasswordRequestForm, db: Session, background_tasks: BackgroundTasks
):
    try:
        # data = user.model_dump()
        # email, password = itemgetter("email", "password")(data)

        # Check if email exists
        user_data = db.query(User).filter(User.email == user.username.lower()).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=APIresponseDetail(
                    None,
                    "Account not found",
                    status.HTTP_404_NOT_FOUND,
                ),
            )
        if user_data.is_active == False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=APIresponseDetail(
                    None,
                    "Account inactive, Contact Support",
                    status.HTTP_403_FORBIDDEN,
                ),
            )
        if user_data.is_verified == False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=APIresponseDetail(
                    None,
                    "Account not verified. Please verify your email",
                    status.HTTP_403_FORBIDDEN,
                ),
            )

        if not verify_password(user.password, user_data.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=APIresponseDetail(
                    None,
                    "Email and Password are invalid",
                    status.HTTP_401_UNAUTHORIZED,
                ),
            )
        access_token = create_access_token(data={"sub": str(user_data.id)})

        response = Response()
        response.set_cookie(
            key="access_token",
            value=f"Bearer {access_token}",
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
        return {
            "access_token": access_token,
            "user_id": str(user_data.id),
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during sign_in: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )
