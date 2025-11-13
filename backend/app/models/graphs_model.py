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

class Graph(Base):
    __tablename__ = "graphs"

    graph_id = Column(
        CHAR(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        nullable=False,
    )

    user_id = Column(CHAR(36), ForeignKey("users.user_id"), nullable=False)
    datafile_id = Column(CHAR(36), ForeignKey("files_metadata.file_id"), nullable=False)

    graph_type = Column(String(50), nullable=False)   # e.g., 'bar', 'pie', 'line'
    graph_title = Column(String(200), nullable=True)
    graph_config = Column(JSON, nullable=True)        # chart.js or plotly config data
    image_url = Column(String(300), nullable=True)    # optional stored chart image

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="graph_entries")
    data_file = relationship("DataFile", back_populates="graph_entries")
