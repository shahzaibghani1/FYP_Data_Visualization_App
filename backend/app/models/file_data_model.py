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

class FileData(Base):
    __tablename__ = "file_data"

    id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        nullable=False,
    )

    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=False)
    file_id = Column(CHAR(36), ForeignKey("files_metadata.file_id"), nullable=False)

    # store structured file content / processed data / parsed info
    file_content = Column(JSON, nullable=False)
    file_schema = Column(String(1000), nullable=True, default=None)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="file_data_entries")
    data_file = relationship("DataFile", back_populates="file_data_entries")