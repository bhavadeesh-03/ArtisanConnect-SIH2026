import os
import subprocess
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.user import User
from app.utils.security import create_access_token

engine = create_engine('postgresql+psycopg://postgres.beenvuwxrfrgdlbkqqfb:Vasanth%40%23123@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres')
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

admin_user = db.query(User).filter(User.role == 'admin').first()
token = create_access_token(data={"sub": str(admin_user.id)})

subprocess.run(["node", "test_puppeteer.js", token])
