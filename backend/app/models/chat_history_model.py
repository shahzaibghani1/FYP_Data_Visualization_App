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

class ChatHistory(Base):
    __tablename__ = "chat_history"

    chat_id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        nullable=False,
    )

    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=False)
    datafile_id = Column(CHAR(36), ForeignKey("files_metadata.file_id"), nullable=False)

    user_query = Column(Text, nullable=False)
    query_response = Column(JSON, nullable=True)
    chat_type = Column(Text, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="chat_history_entries")
    data_file = relationship("DataFile", back_populates="chat_history_entries")