from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
import random
from datetime import datetime, timedelta, timezone
from app.models import otp_model
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc

logger = logging.getLogger(__name__)


async def generate_and_save_otp(user_id: str, purpose: str, db: AsyncSession):
    try:
        otp = f"{random.randint(100000, 999999)}"
        otp_entry = {
            "user_id": user_id,
            "otp_code": otp,
            "purpose": purpose,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
        }
        new_otp = otp_model.Otp(**otp_entry)
        db.add(new_otp)
        await db.commit()
        await db.refresh(new_otp)  # optional, in case you want the ID or timestamp
        return otp
    except Exception as e:
        await db.rollback()
        print(f"Error generating OTP for user_id={user_id}: {str(e)}")
        raise Exception("Failed to generate OTP. Please try again.")
