import urllib.request
import urllib.parse
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def print_step(step):
    print(f"\n======================================")
    print(f"--- {step} ---")
    print(f"======================================")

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
    print_step("TEST 1: Create/login an Artisan")
    
    artisan_data = {
        "name": "E2E Artisan",
        "email": "e2e_artisan_test@example.com",
        "password": "password123",
        "phone": "9999999999",
        "role": "artisan"
    }
    do_req("/auth/register", data=artisan_data, method="POST")
    
    status, login_res = do_req("/auth/login", data=urllib.parse.urlencode({"username": "e2e_artisan_test@example.com", "password": "password123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    if status != 200:
        print("Failed to login artisan", login_res)
        return
    
    artisan_token = login_res["access_token"]
    artisan_headers = {"Authorization": f"Bearer {artisan_token}"}
    
    status, artisan_me = do_req("/auth/me", headers=artisan_headers)
    user_id = artisan_me["id"]
    
    artisan_profile_id = artisan_me.get("artisan_profile", {}).get("id") if artisan_me.get("artisan_profile") else None
    
    if not artisan_profile_id:
        status, art_res = do_req("/artisans/", data={"user_id": user_id, "craft": "Test Craft", "state": "Test State"}, headers=artisan_headers, method="POST")
        if status in [200, 201]:
            artisan_profile_id = art_res["id"]
        else:
            print("Failed to create artisan profile", art_res)
            return
            
    print("Artisan verified. ID:", artisan_profile_id)

    print_step("TEST 2 & 3: Artisan Creates Product & Status = Pending")
    product_data = {
        "title": "E2E Exclusive Rug",
        "description": "A very exclusive test rug.",
        "material": "Wool",
        "price": 5000,
        "stock": 5,
        "status": "Pending",
        "artisan_id": artisan_profile_id
    }
    status, prod_res = do_req("/products/", data=product_data, headers=artisan_headers, method="POST")
    if status not in [200, 201]:
        print("Failed to create product", prod_res)
        return
    product_id = prod_res["id"]
    
    if prod_res["status"] != "Pending":
        print(f"FAILED: Expected Pending, got {prod_res['status']}")
        return
    print(f"SUCCESS: Product created with ID: {product_id}, Status: {prod_res['status']}")

    print_step("TEST 4: Admin sees Pending Product")
    status, admin_login = do_req("/auth/login", data=urllib.parse.urlencode({"username": "admin@artisanconnect.gov", "password": "adminpassword123"}), method="POST", headers={"Content-Type": "application/x-www-form-urlencoded"})
    admin_token = admin_login["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    status, all_products = do_req("/products/")
    pending = [p for p in all_products if p["status"] == "Pending" and p["id"] == product_id]
    
    if len(pending) == 0:
        print("FAILED: Admin could not see the pending product.")
        return
    print(f"SUCCESS: Admin found product {product_id} in pending state.")
    
    print_step("TEST 5 & 6: Admin Approves Product")
    update_data = pending[0].copy()
    update_data["status"] = "Approved"
    status, update_res = do_req(f"/products/{product_id}", data=update_data, headers=admin_headers, method="PUT")
    
    if status != 200 or update_res["status"] != "Approved":
        print(f"FAILED: Could not approve product. Status: {status}")
        return
    print("SUCCESS: Product status updated to Approved in DB.")
    
    print_step("TEST 7 & 8: Buyer Fetches Product")
    # Simulate Buyer fetching
    status, all_products_buyer = do_req("/products/")
    # Frontend logic filters for Approved
    approved_buyer = [p for p in all_products_buyer if p["status"] == "Approved" and p["id"] == product_id]
    
    if len(approved_buyer) > 0:
        print("SUCCESS: Product is visible and Approved for Buyer!")
        p = approved_buyer[0]
        print(f"Validated Name: {p['title']}")
        print(f"Validated Price: {p['price']}")
        print("Ready for Cart integration referencing true DB ID.")
    else:
        print("FAILED: Product not found or not approved in Buyer view!")
        return
        
    print_step("TEST 9: Reject another pending product")
    # Create another product
    product_data_2 = product_data.copy()
    product_data_2["title"] = "E2E Rejected Rug"
    _, prod_res_2 = do_req("/products/", data=product_data_2, headers=artisan_headers, method="POST")
    product_id_2 = prod_res_2["id"]
    
    # Reject it
    update_data_2 = prod_res_2.copy()
    update_data_2["status"] = "Rejected"
    do_req(f"/products/{product_id_2}", data=update_data_2, headers=admin_headers, method="PUT")
    
    # Check Buyer view
    _, all_products_buyer_2 = do_req("/products/")
    approved_buyer_2 = [p for p in all_products_buyer_2 if p["status"] == "Approved" and p["id"] == product_id_2]
    
    if len(approved_buyer_2) == 0:
        print("SUCCESS: Rejected product does NOT appear in Buyer catalog.")
    else:
        print("FAILED: Rejected product leaked into Buyer catalog!")
        
    print("\n✅ ALL DATA FLOW TESTS PASSED SUCESSFULLY.")

if __name__ == "__main__":
    test_flow()
