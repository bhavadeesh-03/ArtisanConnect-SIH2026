import sys
import os
import random
from decimal import Decimal
from dotenv import load_dotenv

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(".env")

# pyrefly: ignore [missing-import]
from sqlalchemy import create_engine
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import sessionmaker
from app.models.user import User, UserRole
from app.models.artisan import Artisan
from app.models.category import Category
from app.models.product import Product, ProductStatus
from app.models.product_image import ProductImage
from app.utils.security import get_password_hash
import os

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("Error: DATABASE_URL not found in .env")
    sys.exit(1)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

def seed_database():
    try:
        print("Starting database seed...")
        
        # 1. Categories
        categories_data = [
            {"name": "Handloom", "description": "Handwoven textiles and fabrics", "icon": "ph-yarn"},
            {"name": "Pottery", "description": "Ceramic and clay items", "icon": "ph-paint-brush"},
            {"name": "Woodcraft", "description": "Carved wooden items", "icon": "ph-tree"},
            {"name": "Jewellery", "description": "Handcrafted jewelry", "icon": "ph-gem-stone"},
            {"name": "Handicrafts", "description": "Traditional handicrafts", "icon": "ph-bag"},
            {"name": "Metal Craft", "description": "Brass and metal artifacts", "icon": "ph-hammer"},
            {"name": "Home Decor", "description": "Decorative items for home", "icon": "ph-house"}
        ]
        
        category_map = {}
        for cat in categories_data:
            existing = db.query(Category).filter(Category.name == cat["name"]).first()
            if not existing:
                new_cat = Category(**cat)
                db.add(new_cat)
                db.commit()
                db.refresh(new_cat)
                category_map[cat["name"]] = new_cat
            else:
                category_map[cat["name"]] = existing
        print(f"Verified/Created {len(category_map)} categories.")

        # 2. Users (Artisans)
        artisans_data = [
            {"name": "Lakshmi Devi", "email": "lakshmi@example.com", "craft": "Handwoven", "state": "Andhra Pradesh"},
            {"name": "Ramesh Kumar", "email": "ramesh@example.com", "craft": "Wheel Pottery", "state": "Rajasthan"},
            {"name": "Priya Sharma", "email": "priya@example.com", "craft": "Filigree", "state": "Odisha"}
        ]
        
        artisan_map = []
        for ad in artisans_data:
            user = db.query(User).filter(User.email == ad["email"]).first()
            if not user:
                user = User(
                    email=ad["email"],
                    password_hash=get_password_hash("password123"),
                    name=ad["name"],
                    phone="9999999999",
                    role=UserRole.artisan
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                
                artisan = Artisan(
                    user_id=user.id,
                    craft=ad["craft"],
                    state=ad["state"],
                    status="Verified"
                )
                db.add(artisan)
                db.commit()
                db.refresh(artisan)
                artisan_map.append(artisan)
            else:
                artisan = db.query(Artisan).filter(Artisan.user_id == user.id).first()
                if artisan:
                    artisan_map.append(artisan)
        print(f"Verified/Created {len(artisan_map)} artisans.")

        if not artisan_map:
            print("No artisans available for products.")
            return

        # 3. Products
        # We need 10 realistic products: 5 Approved, 3 Pending, 2 Rejected
        products_data = [
            # Approved (5)
            {"title": "Handwoven Cotton Saree", "price": 2999, "cat": "Handloom", "artisan_idx": 0, "status": ProductStatus.approved, "image": "assets/saree.jpg", "desc": "Authentic handwoven cotton saree with traditional motifs.", "material": "Cotton"},
            {"title": "Terracotta Vase Set", "price": 1250, "cat": "Pottery", "artisan_idx": 1, "status": ProductStatus.approved, "image": "assets/vase.jpg", "desc": "Beautiful handcrafted terracotta vases for your living room.", "material": "Clay"},
            {"title": "Silver Tribal Necklace", "price": 6750, "cat": "Jewellery", "artisan_idx": 2, "status": ProductStatus.approved, "image": "assets/necklace.jpg", "desc": "Intricate tribal silver necklace using traditional filigree.", "material": "Sterling Silver"},
            {"title": "Brass Jhumka Earrings", "price": 1499, "cat": "Jewellery", "artisan_idx": 2, "status": ProductStatus.approved, "image": "assets/earrings.jpg", "desc": "Elegant brass jhumkas perfect for festive occasions.", "material": "Brass"},
            {"title": "Pashmina Wool Shawl", "price": 8999, "cat": "Handloom", "artisan_idx": 0, "status": ProductStatus.approved, "image": "assets/saree.jpg", "desc": "Luxurious soft pashmina shawl woven meticulously.", "material": "Pashmina Wool"},
            
            # Pending (3)
            {"title": "Blue Pottery Dinner Set", "price": 3200, "cat": "Pottery", "artisan_idx": 1, "status": ProductStatus.pending, "image": "assets/vase.jpg", "desc": "Vibrant blue pottery dinner set imported styles.", "material": "Quartz & Glass"},
            {"title": "Bamboo Storage Basket", "price": 850, "cat": "Handicrafts", "artisan_idx": 0, "status": ProductStatus.pending, "image": "assets/basket.jpg", "desc": "Eco-friendly storage baskets woven from bamboo.", "material": "Bamboo"},
            {"title": "Carved Teakwood Box", "price": 4500, "cat": "Woodcraft", "artisan_idx": 1, "status": ProductStatus.pending, "image": "assets/box.jpg", "desc": "Intricately carved teakwood jewelry box.", "material": "Teak Wood"},
            
            # Rejected (2)
            {"title": "Sandalwood Elephant Figurine", "price": 5500, "cat": "Woodcraft", "artisan_idx": 1, "status": ProductStatus.rejected, "image": "assets/box.jpg", "desc": "Hand-carved sandalwood figurine.", "material": "Sandalwood"},
            {"title": "Dhokra Brass Pendant", "price": 2200, "cat": "Metal Craft", "artisan_idx": 2, "status": ProductStatus.rejected, "image": "assets/earrings.jpg", "desc": "Traditional lost-wax casting brass pendant.", "material": "Brass"}
        ]

        # Ensure we don't duplicate excessively if script is run multiple times
        existing_products_count = db.query(Product).count()
        if existing_products_count < 10:
            for pd in products_data:
                cat_id = category_map[pd["cat"]].id if pd["cat"] in category_map else None
                artisan_id = artisan_map[pd["artisan_idx"]].id
                
                prod = Product(
                    title=pd["title"],
                    description=pd["desc"],
                    price=Decimal(pd["price"]),
                    material=pd["material"],
                    status=pd["status"],
                    category_id=cat_id,
                    artisan_id=artisan_id,
                    stock=random.randint(5, 20)
                )
                db.add(prod)
                db.commit()
                db.refresh(prod)
                
                # Add image
                img = ProductImage(
                    product_id=prod.id,
                    image_url=pd["image"],
                    is_primary=True
                )
                db.add(img)
                db.commit()
            print("Successfully inserted 10 demo products.")
        else:
            print(f"Products already exist ({existing_products_count}), skipping product seed.")
            
        print("Database seed complete.")
    except Exception as e:
        print(f"Error during seed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
