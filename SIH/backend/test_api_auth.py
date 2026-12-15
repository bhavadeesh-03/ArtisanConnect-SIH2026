import sys
sys.path.append('C:\\Users\\SRI PAVANI\\Desktop\\VASANTH_SIH\\SIH\\backend')
from app.database import SessionLocal
from app.models.user import User
import requests
from datetime import timedelta
from app.utils.security import create_access_token

db = SessionLocal()
user = db.query(User).first()
if not user:
    print("No users found in database.")
    sys.exit(1)

access_token_expires = timedelta(minutes=30)
access_token = create_access_token(
    data={"sub": str(user.id), "role": user.role.value if hasattr(user.role, 'value') else user.role},
    expires_delta=access_token_expires
)
db.close()

gen_url = "http://localhost:8000/api/products/generate-description"
headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
payload = {
    "name": "Handwoven Cotton Kalamkari Saree",
    "category": "Handloom",
    "material": "Cotton",
    "price": "2500",
    "time_required": "7 days"
}

print("Running authorized request...")
res = requests.post(gen_url, json=payload, headers=headers)
print(f"HTTP Status: {res.status_code}")
if res.status_code == 200:
    print(f"Response:\n{res.json().get('description')}")
else:
    print(f"Error:\n{res.text}")
