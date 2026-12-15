from app.database import SessionLocal
from app.models import User

def cleanup():
    db = SessionLocal()
    try:
        test_emails = [
            "test_artisan_debug@example.com",
            "test_buyer_debug@example.com"
        ]
        users = db.query(User).filter(User.email.in_(test_emails)).all()
        for user in users:
            print(f"Deleting user: {user.email}")
            db.delete(user)
        db.commit()
        print("Cleanup completed.")
    finally:
        db.close()

if __name__ == "__main__":
    cleanup()
