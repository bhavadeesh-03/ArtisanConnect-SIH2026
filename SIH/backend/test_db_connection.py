import os
from sqlalchemy import text
from app.database import SessionLocal
from dotenv import load_dotenv

load_dotenv()

def test_connection():
    print("Testing Supabase PostgreSQL connection...")
    try:
        # Create a session
        db = SessionLocal()
        
        # Execute SELECT 1
        result = db.execute(text("SELECT 1"))
        value = result.scalar()
        
        if value == 1:
            print("[SUCCESS] Successfully connected to Supabase PostgreSQL and executed SELECT 1.")
        else:
            print(f"[ERROR] Connection succeeded, but SELECT 1 returned an unexpected value: {value}")
            
    except Exception as e:
        print("[ERROR] Failed to connect to Supabase PostgreSQL.")
        print(f"Details: {str(e)}")
    finally:
        # Ensure session is closed
        if 'db' in locals():
            db.close()

if __name__ == "__main__":
    test_connection()
