import urllib.request
import urllib.parse
import json

BASE_URL = "http://127.0.0.1:8000/api"

def do_req(path, data=None, headers=None, method="GET"):
    url = f"{BASE_URL}{path}"
    req_headers = headers or {}
    
    if data is not None:
        if isinstance(data, dict):
            data = json.dumps(data).encode("utf-8")
            req_headers["Content-Type"] = "application/json"
        elif isinstance(data, str):
            data = data.encode("utf-8")
            req_headers["Content-Type"] = "application/x-www-form-urlencoded"
    
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_data = response.read().decode("utf-8")
            if res_data:
                return response.status, json.loads(res_data)
            return response.status, None
    except urllib.error.HTTPError as e:
        res_data = e.read().decode("utf-8")
        return e.code, json.loads(res_data) if res_data else None

def test_auth():
    print("--- Test Artisan Registration & Login ---")
    artisan_data = {
        "name": "Test Artisan",
        "email": "test_artisan_debug@example.com",
        "password": "password123",
        "phone": "9999999991",
        "role": "artisan"
    }
    status, res = do_req("/auth/register", data=artisan_data, method="POST")
    print("Artisan Register:", status, res)
    
    status, login_res = do_req("/auth/login", data=urllib.parse.urlencode({"username": "test_artisan_debug@example.com", "password": "password123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    print("Artisan Login:", status, "token present" if login_res and "access_token" in login_res else login_res)
    
    if login_res and "access_token" in login_res:
        token = login_res["access_token"]
        status, me_res = do_req("/auth/me", headers={"Authorization": f"Bearer {token}"})
        print("Artisan /auth/me:", status, me_res["role"])
    
    print("\n--- Test Buyer Registration & Login ---")
    buyer_data = {
        "name": "Test Buyer",
        "email": "test_buyer_debug@example.com",
        "password": "password123",
        "phone": "9999999992",
        "role": "buyer"
    }
    status, res = do_req("/auth/register", data=buyer_data, method="POST")
    print("Buyer Register:", status, res)
    
    status, login_res = do_req("/auth/login", data=urllib.parse.urlencode({"username": "test_buyer_debug@example.com", "password": "password123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    print("Buyer Login:", status, "token present" if login_res and "access_token" in login_res else login_res)
    
    if login_res and "access_token" in login_res:
        token = login_res["access_token"]
        status, me_res = do_req("/auth/me", headers={"Authorization": f"Bearer {token}"})
        print("Buyer /auth/me:", status, me_res["role"])
        
    print("\n--- Test Admin Login ---")
    status, login_res = do_req("/auth/login", data=urllib.parse.urlencode({"username": "admin@artisanconnect.gov", "password": "adminpassword123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    print("Admin Login:", status, "token present" if login_res and "access_token" in login_res else login_res)
    
    if login_res and "access_token" in login_res:
        token = login_res["access_token"]
        status, me_res = do_req("/auth/me", headers={"Authorization": f"Bearer {token}"})
        print("Admin /auth/me:", status, me_res["role"])

if __name__ == "__main__":
    test_auth()
