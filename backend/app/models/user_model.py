from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from datetime import datetime, timezone
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum


class LoginProvider(str, enum.Enum):
    local = "local"
    google = "google"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(50), nullable=True)
    email = Column(String(50), unique=True, nullable=True)
    password = Column(String(200), nullable=True)
    created_at = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    is_active = Column(Boolean, default=False)
    is_verified = Column(Boolean, default=False)
    google_id = Column(String(100), nullable=True)
    profile_pic = Column(String(100), nullable=True)
    login_provider = Column(Enum(LoginProvider), default=LoginProvider.local)
    otps = relationship("Otp", back_populates="user")
