import random
from fastapi import BackgroundTasks, status, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.models import user_model, otp_model
from app.models.user_model import User, LoginProvider
from app.models.otp_model import Otp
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
from app.utils.auth_utils import (
    verify_password,
    create_access_token,
    get_password_hash,
    verify_token,
)
from app.config.jwt_config import settings
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc
from sqlalchemy.orm import joinedload



async def signUp(user, db: AsyncSession, background_tasks: BackgroundTasks):
    try:
        data = user.model_dump()
        name, email, password = itemgetter("name", "email", "password")(data)

        # ✅ Check if email exists
        result = await db.execute(select(User).where(User.email == email.lower()))
        existing_user = result.scalar_one_or_none()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=APIresponseDetail(
                    None,
                    "Account Already Exist. Login to Continue",
                    status.HTTP_409_CONFLICT,
                ),
            )

        # ✅ Create new user
        encrypted_password = hash_password(password)
        new_user = user_model.User(
            name=name, email=email.lower(), password=encrypted_password
        )
        db.add(new_user)
        await db.commit()
        await db.refresh(new_user)

        # ✅ Generate and store OTP
        otp = await generate_and_save_otp(new_user.user_id, "verify", db)

        # ✅ Add background task
        background_tasks.add_task(send_otp_email, email, otp)

        return {
            "detail": {
                "msg": "Registered Successfully, Please Verify your account",
                "data": {"user_id": new_user.user_id},
                "status": 200,
            }
        }

    except HTTPException:
        raise

    except Exception as e:
        # ✅ Rollback in case of any error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during registration: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )

# --------------------------------------------------------------------------------------
async def signIn(
    user: OAuth2PasswordRequestForm, db: AsyncSession
):
    try:
        # Check if email exists
        user_data = await db.execute(select(User).where(
            User.email == user.username.lower()))
        user_data_entry = user_data.scalar_one_or_none()
        if not user_data_entry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=APIresponseDetail(
                    None,
                    "Account not found",
                    status.HTTP_404_NOT_FOUND,
                ),
            )
        if user_data_entry.is_active == False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=APIresponseDetail(
                    None,
                    "Account inactive, Contact Support",
                    status.HTTP_403_FORBIDDEN,
                ),
            )
        if user_data_entry.is_verified == False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=APIresponseDetail(
                    None,
                    "Account not verified. Please verify your email",
                    status.HTTP_403_FORBIDDEN,
                ),
            )

        if not verify_password(user.password, user_data_entry.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=APIresponseDetail(
                    None,
                    "Email and Password are invalid",
                    status.HTTP_401_UNAUTHORIZED,
                ),
            )
        expire = datetime.now(timezone.utc) + timedelta(days=1)
        access_token = create_access_token(
            data={"user_id": str(user_data_entry.user_id), "name": user_data_entry.name}, expire=expire
        )

        response = Response()
        response.set_cookie(
            key="access_token",
            value=f"{access_token}",
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
        return APIresponse(
            {"token": access_token, "user_id": str(user_data_entry.user_id), "name": user_data_entry.name},
            "Login Successful",
            200,
        )

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during sign_in: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )

#----------------------------------------------------------------------------------------
async def signInWithGoogle(
    user, db: AsyncSession
):
    try:
        print(user)
        # Check if email exists
        user_data = await db.execute(select(User).where(
            User.email == user.email.lower()))
        user_data_entry = user_data.scalar_one_or_none()
        if not user_data_entry:
            user_data_entry = User(
            name=user.name,
            email=user.email,
            login_provider=LoginProvider.google,
            is_verified=True
        )
            db.add(user_data_entry)
            await db.commit()
            await db.refresh(user_data_entry)
        print(user_data_entry)
        expire = datetime.now(timezone.utc) + timedelta(days=1)
        access_token = create_access_token(
            data={"user_id": str(user_data_entry.user_id), "name": user_data_entry.name}, expire=expire
        )

        response = Response()
        response.set_cookie(
            key="access_token",
            value=f"{access_token}",
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
        return APIresponse(
            {"token": access_token, "user_id": str(user_data_entry.user_id), "name": user_data_entry.name},
            "Login Successful",
            200,
        )

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during sign_in: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )


# ---------------------------------------------------------------------------------------
async def verify_OTP(user, db: AsyncSession):
    try:
        # Build query
        stmt = (
            select(Otp, User)
            .join(User)
            .where(
                and_(
                    User.email == user.email,
                    Otp.purpose == user.purpose,
                    Otp.used == False,
                    Otp.expires_at > datetime.now(timezone.utc),
                )
            )
            .order_by(desc(Otp.created_at))
        )

        # Execute query
        result = await db.execute(stmt)
        row = result.first()

        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=APIresponseDetail(
                    None,
                    "Invalid OTP",
                    status.HTTP_404_NOT_FOUND,
                ),
            )

        otp_data, user_data = row

        # Purpose: forget_password
        if otp_data.purpose == "forget_password":
            if otp_data.otp_code == user.otp:
                otp_data.used = True
                user_data.is_verified = True
                await db.commit()

                expire = datetime.now(timezone.utc) + timedelta(minutes=15)
                access_token = create_access_token(
                    data={"user_id": str(user_data.user_id)}, expire=expire
                )
                payload = verify_token(access_token)
                print(payload)

                return APIresponse(
                    {"token": access_token, "payload": payload},
                    "OTP Verification Successful. Set the new Password",
                    200,
                )

        # Purpose: verify
        if otp_data.purpose == "verify":
            if otp_data.otp_code == user.otp:
                otp_data.used = True
                user_data.is_verified = True
                await db.commit()
                return APIresponse(None, "OTP Verification Successful", 200)

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during sign_in: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )

# ----------------------------------------------------------------------------------------
async def verify_email(user, db: AsyncSession, background_tasks: BackgroundTasks):
    try:
        # Check if email exists
        data = await db.execute(select(User).where(User.email == user.email.lower()))
        result = data.scalar_one_or_none()
        if result is not None:
            otp = await generate_and_save_otp(result.user_id, "forget_password", db)
            background_tasks.add_task(send_otp_email, result.email, otp)
            return APIresponse(model_to_dict(result), "Email Found Successful", 200)
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=APIresponseDetail(
                    None,
                    "Email doesn't exist",
                    status.HTTP_404_NOT_FOUND,
                ),
            )
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during verify_email: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )


async def reset_password(user, db: AsyncSession, token):
    try:
        # Check if email exists
        payload = verify_token(token.credentials)
        result = await db.execute(select(User).where(User.user_id == payload['user_id']))
        find_user = result.scalar_one_or_none()
        if not find_user:
            raise HTTPException(status_code=404, detail="User not found")
        find_user.password = hash_password(user.password)
        await db.commit()
        return APIresponse(
            None,
            "Password Updated Successfully",
            200,
        )
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during verify_email: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )


async def resend_otp(user, db: AsyncSession, background_tasks: BackgroundTasks):
    try:
        # Build query with join
        stmt = (
            select(Otp, User)
            .join(User)
            .where(
                User.email == user.email,
                Otp.purpose == user.purpose,
                Otp.used == False
            )
            .order_by(Otp.created_at.desc())
        )

        # Execute and fetch the first result
        result = await db.execute(stmt)
        result = result.first()  # gives tuple (Otp, User) or None

        if not result:
            raise HTTPException(
                status_code=404,
                detail=APIresponseDetail(None, "OTP not found", 404),
            )

        otp_data, user_data = result

        # Check attempts
        if otp_data.attempts > 5:
            raise HTTPException(
                status_code=429,
                detail=APIresponseDetail(None, "Too many attempts", 429),
            )

        # Check time difference
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        diff = now - otp_data.created_at
        seconds = diff.total_seconds()

        if seconds < 300:
            remaining_seconds = 300 - int(seconds)
            minutes = remaining_seconds // 60
            seconds = remaining_seconds % 60
            wait_time = f"{minutes:02d} minutes and {seconds:02d} seconds"

            raise HTTPException(
                status_code=400,
                detail=APIresponseDetail(
                    None,
                    f"Please wait {wait_time} before requesting a new OTP",
                    400,
                ),
            )

        # Update OTP
        await otp_data.increment_attempts(db)  # make sure this works with async
        otp_data.created_at = now
        otp_data.expires_at = now + timedelta(minutes=10)

        await db.commit()
        await db.refresh(otp_data)

        # Send OTP in background
        background_tasks.add_task(send_otp_email, user.email, otp_data.otp_code)

        return APIresponse(None, "OTP Resend Successfully", 200)

    except HTTPException:
        raise

    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during verify_email: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )