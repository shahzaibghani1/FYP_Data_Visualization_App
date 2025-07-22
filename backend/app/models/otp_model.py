from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base
import enum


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
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Optional: Establish relationship back to User
    user = relationship("User", back_populates="otps")
