import sys
from pathlib import Path

# Add project root to Python path
sys.path.insert(0, str(Path(__file__).parent))

from app.core.database import Base, engine
from app.models.user_model import User
from app.models.otp_model import Otp


def reset_db():
    print("Dropping all tables...")
    Base.metadata.drop_all(bind=engine)

    print("Creating all tables...")
    Base.metadata.create_all(bind=engine)

    print("Database reset complete!")


if __name__ == "__main__":
    reset_db()
