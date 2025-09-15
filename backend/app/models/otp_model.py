from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base
import enum
from sqlalchemy.ext.asyncio import AsyncSession


class OtpPurpose(str, enum.Enum):
    verify = "verify"
    forget_password = "forget_password"


class Otp(Base):
    __tablename__ = "otps"

    id = Column(Integer, primary_key=True, autoincrement=True)
    otp_code = Column(String(6), nullable=True)
    purpose = Column(Enum(OtpPurpose), nullable=True)

    created_at = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    expires_at = Column(DateTime(timezone=True), nullable=True)
    used = Column(Boolean, default=False, nullable=True)

    # ✅ Changed from Integer → UUID (CHAR(36)) foreign key
    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=True)

    attempts = Column(Integer, default=0, nullable=False)  # Added attempts column

    # Relationship back to User
    user = relationship("User", back_populates="otps", lazy="selectin")

    def is_expired(self):
        return datetime.now(timezone.utc) > self.expires_at

    async def increment_attempts(self, db: AsyncSession):
        self.attempts += 1
        db.add(self)
        await db.commit()
        await db.refresh(self)
