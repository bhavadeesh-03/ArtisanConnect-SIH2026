import sys
from playwright.sync_api import sync_playwright
import json

def run():
    # first get the token
    import sys
    import os
    sys.path.append(os.getcwd())
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from app.models.user import User
    from app.utils.security import create_access_token

    engine = create_engine('postgresql+psycopg://postgres.beenvuwxrfrgdlbkqqfb:Vasanth%40%23123@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres')
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    admin_user = db.query(User).filter(User.role == 'admin').first()
    token = create_access_token(data={"sub": str(admin_user.id)})

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        # Go to a page on localhost:5500 to set sessionStorage
        page.goto("http://localhost:5500/")
        page.evaluate(f"sessionStorage.setItem('admin_token', '{token}')")

        network_errors = []
        def on_response(response):
            if "generate-certificate" in response.url:
                print(f"Browser Request Status: {response.status}")
                print(f"Response Headers: {response.headers}")
                try:
                    print(f"Response body: {response.text()}")
                except Exception as e:
                    print(f"Response body error: {e}")

        def on_request(request):
            if "generate-certificate" in request.url:
                print(f"Browser Request Payload: {request.post_data}")
                print(f"Authorization header present: {'Authorization' in request.headers}")

        page.on("response", on_response)
        page.on("request", on_request)
        page.on("console", lambda msg: print(f"Browser Console: {msg.text}") if msg.type == "error" else None)

        page.goto("http://localhost:5500/admin.html")
        page.wait_for_selector("text=Certified Artisans")
        
        # Click on Certified Artisans tab
        page.click("text=Certified Artisans")
        page.wait_for_selector("text=Generate Certificates")
        
        print("Clicking Generate Certificates...")
        page.click("text=Generate Certificates")
        page.wait_for_timeout(3000)
        
        browser.close()

if __name__ == '__main__':
    run()
