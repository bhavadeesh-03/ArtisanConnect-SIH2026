import requests
import time

base_url = "http://127.0.0.1:8000/api"

print("1. Logging in to get JWT token...")
login_data = {"email": "test@example.com", "password": "password123"}
response = requests.post(f"{base_url}/auth/login", json=login_data)

if response.status_code != 200:
    print("Login failed! Trying to register...")
    reg_data = {"email": "test@example.com", "password": "password123", "full_name": "Test User", "role": "artisan"}
    requests.post(f"{base_url}/auth/register", json=reg_data)
    response = requests.post(f"{base_url}/auth/login", json=login_data)

if response.status_code == 200:
    token = response.json().get("access_token")
    print("Login successful! Token obtained.")
else:
    print("Failed to authenticate.")
    exit(1)

print("\n2. Testing live enhancement endpoint...")
image_path = "backend/sample.jpg"

with open(image_path, "rb") as f:
    files = {"file": ("sample.jpg", f, "image/jpeg")}
    headers = {"Authorization": f"Bearer {token}"}
    
    start = time.time()
    res = requests.post(f"{base_url}/artisans/enhance-image", files=files, headers=headers)
    
    print(f"Status Code: {res.status_code}")
    print(f"Time taken: {time.time() - start:.2f}s")
    
    if res.status_code == 200:
        with open("backend/live_api_output.jpg", "wb") as out:
            out.write(res.content)
        print(f"Success! Saved to backend/live_api_output.jpg ({len(res.content)} bytes)")
    else:
        print(f"Error: {res.text}")
