import urllib.request
import urllib.parse
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def print_step(step):
    print(f"\n--- {step} ---")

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

def test_flow():
    # 1. Artisan Login
    print_step("Artisan Login")
    artisan_data = {
        "name": "Test Artisan",
        "email": "test_artisan_e2e@example.com",
        "password": "password123",
        "phone": "1234567890",
        "role": "artisan"
    }
    do_req("/auth/register", data=artisan_data, method="POST")
    
    status, login_res = do_req("/auth/login", data=urllib.parse.urlencode({"username": "test_artisan_e2e@example.com", "password": "password123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    if status != 200:
        print("Failed to login artisan", login_res)
        return
    
    artisan_token = login_res["access_token"]
    artisan_headers = {"Authorization": f"Bearer {artisan_token}"}
    
    status, artisan_me = do_req("/auth/me", headers=artisan_headers)
    user_id = artisan_me["id"]
    
    # Check if artisan profile already exists
    artisan_profile_id = artisan_me.get("artisan_profile", {}).get("id") if artisan_me.get("artisan_profile") else None
    
    if not artisan_profile_id:
        status, art_res = do_req("/artisans/", data={"user_id": user_id, "craft": "Pottery", "state": "TestState"}, headers=artisan_headers, method="POST")
        if status in [200, 201]:
            artisan_profile_id = art_res["id"]
        else:
            print("Failed to create artisan profile", art_res)
            return

    print_step("Artisan Creates Product")
    product_data = {
        "title": "Test E2E Product",
        "description": "A beautiful test product",
        "material": "Clay",
        "price": 500,
        "stock": 10,
        "status": "Pending",
        "artisan_id": artisan_profile_id
    }
    status, prod_res = do_req("/products/", data=product_data, headers=artisan_headers, method="POST")
    if status not in [200, 201]:
        print("Failed to create product", prod_res)
        return
    product_id = prod_res["id"]
    print(f"Product created with ID: {product_id}, Status: {prod_res['status']}")

    print_step("Admin Login")
    status, admin_login = do_req("/auth/login", data=urllib.parse.urlencode({"username": "admin@artisanconnect.gov", "password": "adminpassword123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    admin_token = admin_login["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    print_step("Admin Approves Product")
    status, all_products = do_req("/products/")
    pending = [p for p in all_products if p["status"] == "Pending" and p["id"] == product_id]
    print(f"Admin found {len(pending)} pending product(s) with ID {product_id}")
    
    if pending:
        update_data = pending[0].copy()
        update_data["status"] = "Approved"
        status, update_res = do_req(f"/products/{product_id}", data=update_data, headers=admin_headers, method="PUT")
        print("Admin update response status:", status)
    
    print_step("Buyer Fetches Product")
    status, all_products_buyer = do_req("/products/")
    approved_buyer = [p for p in all_products_buyer if p["status"] == "Approved" and p["id"] == product_id]
    
    if approved_buyer:
        print("SUCCESS: Product is visible and Approved for Buyer!")
    else:
        print("FAILED: Product not found or not approved in Buyer view!")

if __name__ == "__main__":
    test_flow()
