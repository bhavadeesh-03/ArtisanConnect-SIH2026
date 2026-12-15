from app.database import engine, Base
# Import all models so SQLAlchemy knows about them before create_all
from app.models import User, Artisan, Category, Product, ProductImage

def init_db():
    print("Initializing Phase 1 Database Tables...")
    try:
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("[SUCCESS] Tables created successfully.")
    except Exception as e:
        print(f"[ERROR] Failed to create tables: {str(e)}")

if __name__ == "__main__":
    init_db()
