import sys
import os
sys.path.append(os.getcwd())

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.user import User
from app.utils.security import create_access_token
import requests
import json

engine = create_engine('postgresql+psycopg://postgres.beenvuwxrfrgdlbkqqfb:Vasanth%40%23123@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres')
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

admin_user = db.query(User).filter(User.role == 'admin').first()
if not admin_user:
    print('No admin user found')
    sys.exit(1)

token = create_access_token(data={"sub": str(admin_user.id)})
print(f'Got admin user: {admin_user.email}, ID: {admin_user.id}')
print(f'JWT present: YES')

url = "http://127.0.0.1:8000/api/admin/generate-certificate"
headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {token}"
}
payload = {
    "artisan_name": "Lakshmi Devi",
    "product_name": "Handwoven Cotton Saree",
    "category": "Handloom",
    "units_sold": 1420,
    "sales_revenue": 4258580,
    "status": "Verified"
}

print('Sending request to', url)
response = requests.post(url, headers=headers, json=payload)
print(f'Status Code: {response.status_code}')
print('Response text:')
print(response.text)
