from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.mysql import CHAR
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base
import enum
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.dialects.postgresql import JSONB


class FileChatHistory(Base):
    __tablename__ = "filechathistory"

    id = Column(Integer, primary_key=True, autoincrement=True)
    file_id = Column(CHAR(36), ForeignKey("files_metadata.file_id"), nullable=False)
    user_query = Column(String(255), nullable=True)
    query_result = Column(JSONB, nullable=False)
    is_error = Column(Boolean, nullable=False)
    error_message = Column(String(255), nullable=False)

    # Relationship back to Datafile
    user = relationship("DataFile", back_populates="filechathistory", lazy="selectin")

