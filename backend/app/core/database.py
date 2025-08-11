from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config.db_config import settings
from sqlalchemy.exc import OperationalError


DATABASE_URL_WITHOUT_DB = (
    f"mysql+pymysql://{settings.MYSQL_USER}:{settings.MYSQL_PASSWORD}"
    f"@{settings.MYSQL_HOST}:{settings.MYSQL_PORT}"
)
engine_no_db = create_engine(DATABASE_URL_WITHOUT_DB, isolation_level="AUTOCOMMIT")


try:
    with engine_no_db.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS {settings.MYSQL_DB}"))
except OperationalError as e:
    print("Error creating database:", e)


DATABASE_URL = (
    f"mysql+pymysql://{settings.MYSQL_USER}:{settings.MYSQL_PASSWORD}"
    f"@{settings.MYSQL_HOST}:{settings.MYSQL_PORT}/{settings.MYSQL_DB}"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

__all__ = ["Base", "engine", "SessionLocal"]


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
