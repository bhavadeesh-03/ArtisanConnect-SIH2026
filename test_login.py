import requests

try:
    response = requests.post(
        "http://127.0.0.1:8000/api/auth/login",
        json={"email": "test@test.com", "password": "test"},
        timeout=5
    )
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
