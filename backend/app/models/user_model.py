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
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(  # Added for tracking updates
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    is_active = Column(Boolean, default=True, nullable=False)  # Default True
    is_verified = Column(Boolean, default=False, nullable=False)
    google_id = Column(String(100), nullable=True)
    profile_pic = Column(String(100), nullable=True)
    login_provider = Column(Enum(LoginProvider), default=LoginProvider.local)
    otps = relationship("Otp", back_populates="user")
