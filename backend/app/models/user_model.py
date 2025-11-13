import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Enum
from sqlalchemy.dialects.mysql import CHAR
from datetime import datetime, timezone
from sqlalchemy.orm import relationship
from app.core.database import Base
import enum


class LoginProvider(str, enum.Enum):
    local = "local"
    google = "google"


class User(Base):
    __tablename__ = "users"

    user_id = Column(
        CHAR(36),  # stores UUID as a human-readable string
        primary_key=True,
        default=lambda: str(uuid.uuid4()),  # generates UUID automatically
        unique=True,
        nullable=False
    )

    name = Column(String(50), nullable=True)
    email = Column(String(50), unique=True, nullable=True)
    password = Column(String(200), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    google_id = Column(String(100), nullable=True)
    profile_pic = Column(String(100), nullable=True)
    login_provider = Column(Enum(LoginProvider), default=LoginProvider.local)

    otps = relationship("Otp", back_populates="user")
    # inside User model
    datafiles = relationship("DataFile", back_populates="user")
    file_data_entries = relationship("FileData", back_populates="user")
    chat_history_entries = relationship("ChatHistory", back_populates="user")
    graph_entries = relationship("Graph", back_populates="user")
    log_entries = relationship("Log", back_populates="user")
