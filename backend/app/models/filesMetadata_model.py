from sqlalchemy import Column, String, DateTime, ForeignKey, BigInteger, Enum, Text
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship, Session
from datetime import datetime, timezone
from app.core.database import Base
import enum
import uuid


class FileStatus(str, enum.Enum):
    active = "active"
    deleted = "deleted"


class DataFile(Base):
    __tablename__ = "files_metadata"

    # Primary key: UUID as CHAR(36)
    file_id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        nullable=False,
    )

    # FK → users.user_id (UUID)
    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=False)

    # File metadata
    original_filename = Column(String(255), nullable=False)   # e.g., "invoice.pdf"
    stored_filename = Column(String(255), nullable=False)     # e.g., "uuid.pdf"
    file_type = Column(String(300), nullable=True)             # mime type or extension
    file_size = Column(BigInteger, nullable=False)            # in bytes
    description = Column(String(1000), nullable=True, default=None)
    file_data = Column(JSONB, nullable=False)

    # Upload info
    upload_date = Column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    status = Column(Enum(FileStatus), default=FileStatus.active, nullable=False)

    # Relationship back to user
    user = relationship("User", back_populates="datafiles")
    file_data_entries = relationship("FileData", back_populates="data_file")
    chat_history_entries = relationship("ChatHistory", back_populates="data_file")
    graph_entries = relationship("Graph", back_populates="data_file")
    log_entries = relationship("Log", back_populates="data_file")

    # -------- Helper Methods --------
    @classmethod
    def get_files_by_user(cls, db: Session, user_id: str):
        """
        Return all active files belonging to a given user.
        """
        return db.query(cls).filter(cls.user_id == user_id, cls.status == FileStatus.active).all()
