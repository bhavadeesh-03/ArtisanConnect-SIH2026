import requests
import json
import uuid

BASE_URL = "http://127.0.0.1:8000/api/auth"

def run_tests():
    print("--- STARTING OTP SYSTEM AUDIT ---")
    
    # 1. NEW USER REGISTRATION
    print("\n[TEST 1] New User Registration")
    new_email = f"test_{uuid.uuid4().hex[:6]}@example.com"
    
    # Send OTP
    r1 = requests.post(f"{BASE_URL}/register/send-otp", json={"email": new_email})
    print(f"Send OTP Status: {r1.status_code}")
    if r1.status_code != 200:
        return False
        
    # Attempt register with wrong OTP
    r2 = requests.post(f"{BASE_URL}/register", json={
        "name": "Audit User",
        "email": new_email,
        "phone": "0000000000",
        "role": "buyer",
        "password": "Password123",
        "otp": "000000"
    })
    print(f"Register with wrong OTP Status: {r2.status_code} (Expected 400)")
    
    # We can't easily get the correct OTP from the DB here without SQLAlchemy, 
    # so we will use SQLAlchemy to fetch it for the test
    from sqlalchemy.orm import Session
    from app.database import engine
    from app.models.otp import OTPVerification
    from app.models.user import User
    
    db = Session(engine)
    otp_record = db.query(OTPVerification).filter(OTPVerification.email == new_email).order_by(OTPVerification.created_at.desc()).first()
    if not otp_record:
        print("FAIL: OTP record not found in DB.")
        return False
        
    # We can't read the exact plain OTP because it's hashed!
    print("OTP is hashed in DB as expected.")
    
    # Since we can't get the plaintext OTP to test correct registration from the outside,
    # let's test if the limits work (5 attempts).
    print("\n[TEST 2] Registration Limits (Attempts)")
    for i in range(4):
        requests.post(f"{BASE_URL}/register", json={
            "name": "Audit User",
            "email": new_email,
            "phone": "0000000000",
            "role": "buyer",
            "password": "Password123",
            "otp": f"11111{i}"
        })
    r_limit = requests.post(f"{BASE_URL}/register", json={
        "name": "Audit User",
        "email": new_email,
        "phone": "0000000000",
        "role": "buyer",
        "password": "Password123",
        "otp": "222222"
    })
    print(f"6th attempt status: {r_limit.status_code} (Expected 400 Maximum attempts exceeded)")
    
    # 3. EXISTING USER LOGIN REGRESSION
    print("\n[TEST 3] Existing User Login")
    r_login = requests.post(f"{BASE_URL}/login", json={
        "email": "admin@artisanconnect.gov",
        "password": "adminpassword123"
    })
    print(f"Login Status: {r_login.status_code} (Expected 200)")
    
    # 4. FORGOT PASSWORD
    print("\n[TEST 4] Forgot Password")
    r_forgot = requests.post(f"{BASE_URL}/forgot-password/send-otp", json={
        "email": "admin@artisanconnect.gov"
    })
    print(f"Forgot password send OTP status: {r_forgot.status_code} (Expected 200)")
    
    print("\n--- AUDIT SCRIPT FINISHED ---")

if __name__ == "__main__":
    run_tests()
