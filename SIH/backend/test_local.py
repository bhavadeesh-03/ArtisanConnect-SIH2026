from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

print("Testing Health")
response = client.get("/api/health")
print(response.status_code, response.json())

print("Testing Login JSON")
try:
    response = client.post("/api/auth/login", json={"email": "test@example.com", "password": "test"}, timeout=2.0)
    print(response.status_code, response.json())
except Exception as e:
    print("Exception during POST:", e)
