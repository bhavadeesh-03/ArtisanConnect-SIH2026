import sys
import os
from dotenv import load_dotenv

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(".env")

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.user import User, UserRole
from app.utils.security import get_password_hash

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    print("Error: DATABASE_URL not found in .env")
    sys.exit(1)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

def create_admin():
    admin_email = "admin@artisanconnect.gov"
    admin_password = "adminpassword123"
    
    existing = db.query(User).filter(User.email == admin_email).first()
    if existing:
        print(f"Admin user already exists with email: {admin_email}")
        return

    hashed_password = get_password_hash(admin_password)
    new_admin = User(
        name="System Admin",
        email=admin_email,
        phone="+91 0000000000",
        role=UserRole.admin,
        password_hash=hashed_password
    )
    
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)
    print(f"Successfully created admin user: {admin_email}")

if __name__ == "__main__":
    create_admin()
