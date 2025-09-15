from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config.db_config import settings
from sqlalchemy.exc import OperationalError
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine


DATABASE_URL = (
    f"postgresql+asyncpg://{settings.MYSQL_USER}:{settings.MYSQL_PASSWORD}"
    f"@{settings.MYSQL_HOST}:{settings.MYSQL_PORT}"
)

# DATABASE_URL_WITHOUT_DB = (
#     f"postgresql+asyncpg://{settings.MYSQL_USER}:{settings.MYSQL_PASSWORD}"
#     f"@{settings.MYSQL_HOST}:{settings.MYSQL_PORT}"
# )
# engine_no_db = create_async_engine(DATABASE_URL_WITHOUT_DB, isolation_level="AUTOCOMMIT")


# try:
#     with engine_no_db.connect() as conn:
#         conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {settings.MYSQL_DB}"))
# except OperationalError as e:
#     print("Error creating database:", e)


engine = create_async_engine(DATABASE_URL, echo=False, future=True)

AsyncSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    class_=AsyncSession,
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

# def get_db():
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()
