import uuid
from sqlalchemy import (
    Column,
    String,
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    CHAR,
    JSON,
    BigInteger,
    Text,
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class Log(Base):
    __tablename__ = "logs"

    log_id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        nullable=False,
    )

    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=True)
    datafile_id = Column(CHAR(36), ForeignKey("files_metadata.file_id"), nullable=True)

    action = Column(String(255), nullable=False)  # e.g., "uploaded file", "generated chart"
    details = Column(Text, nullable=True)
    log_level = Column(String(50), nullable=True, default="INFO")  # INFO, ERROR, WARNING

    timestamp = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="log_entries")
    data_file = relationship("DataFile", back_populates="log_entries")


