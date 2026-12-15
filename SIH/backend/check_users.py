import sys
sys.path.append('C:\\Users\\SRI PAVANI\\Desktop\\VASANTH_SIH\\SIH\\backend')
from app.database import SessionLocal
from app.models.user import User

db = SessionLocal()
users = db.query(User).all()
for u in users:
    print(f"ID: {u.id}, Email: {u.email}, Role: {u.role.value if hasattr(u.role, 'value') else u.role}")
db.close()
