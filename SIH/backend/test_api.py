import requests

try:
    # First login to get a token
    login_url = "http://localhost:8000/api/auth/login"
    login_data = {"username": "lakshmi@example.com", "password": "password123"}
    response = requests.post(login_url, data=login_data)
    if response.status_code != 200:
        print(f"Login failed: {response.status_code} - {response.text}")
        exit(1)
        
    token = response.json().get("access_token")
    
    # Now call generate-description
    gen_url = "http://localhost:8000/api/products/generate-description"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    payload = {
        "name": "Handmade Terracotta Pot",
        "category": "Pottery",
        "material": "Clay",
        "time_required": "2 days"
    }
    
    res = requests.post(gen_url, json=payload, headers=headers)
    if res.status_code == 200:
        print(f"SUCCESS:\n{res.json().get('description')}")
    else:
        print(f"FAILED: {res.status_code} - {res.text}")

except Exception as e:
    print(f"Error: {e}")
