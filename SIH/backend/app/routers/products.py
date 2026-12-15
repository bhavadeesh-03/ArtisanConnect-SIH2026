from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Form
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.product import Product
from app.models.artisan import Artisan
from app.models.category import Category
from app.models.user import User, UserRole
from app.schemas.product import ProductCreate, ProductResponse
from app.services.auth import get_current_user
from app.services.gemini_service import generate_product_description

router = APIRouter(prefix="/products", tags=["Products"])

@router.post("/generate-description")
async def generate_description(
    image: UploadFile = File(...),
    name: str = Form(""),
    category: str = Form(""),
    material: str = Form(""),
    price: str = Form(""),
    time_required: str = Form(""),
    quantity_produced: str = Form(""),
    cost_materials: str = Form(""),
    cost_labor: str = Form(""),
    mode: str = Form("generate"),
    voice_text: str = Form(""),
    current_user: User = Depends(get_current_user)
):
    try:
        data = {
            "name": name,
            "category": category,
            "material": material,
            "price": price,
            "time_required": time_required,
            "quantity_produced": quantity_produced,
            "cost_materials": cost_materials,
            "cost_labor": cost_labor
        }
        image_bytes = await image.read()
        mime_type = image.content_type or "image/jpeg"
        description = generate_product_description(data, image_bytes, mime_type, mode, voice_text)
        return {"description": description}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def check_product_ownership(db: Session, product: Product, user: User):
    if user.role == UserRole.admin:
        return True
    artisan = db.query(Artisan).filter(Artisan.id == product.artisan_id).first()
    if not artisan or artisan.user_id != user.id:
        return False
    return True

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product: ProductCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    artisan = db.query(Artisan).filter(Artisan.id == product.artisan_id).first()
    if not artisan:
        raise HTTPException(status_code=404, detail="Artisan not found")
        
    if current_user.role != UserRole.admin and artisan.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot create product for another artisan")
        
    if product.category_id is not None:
        category = db.query(Category).filter(Category.id == product.category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
            
    new_product = Product(
        artisan_id=product.artisan_id,
        category_id=product.category_id,
        title=product.title,
        description=product.description,
        material=product.material,
        price=product.price,
        stock=product.stock,
        production_cost_materials=product.production_cost_materials,
        production_cost_labor=product.production_cost_labor,
        status=product.status
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.get("/", response_model=List[ProductResponse])
def get_products(
    skip: int = 0, 
    limit: int = 100, 
    category_id: Optional[int] = None,
    artisan_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    if category_id is not None:
        query = query.filter(Product.category_id == category_id)
    if artisan_id is not None:
        query = query.filter(Product.artisan_id == artisan_id)
        
    return query.offset(skip).limit(limit).all()

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int, 
    product_update: ProductCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if not check_product_ownership(db, db_product, current_user):
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    artisan = db.query(Artisan).filter(Artisan.id == product_update.artisan_id).first()
    if not artisan:
        raise HTTPException(status_code=404, detail="Artisan not found")
        
    if current_user.role != UserRole.admin and artisan.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot assign product to another artisan")
        
    if product_update.category_id is not None:
        category = db.query(Category).filter(Category.id == product_update.category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
            
    db_product.artisan_id = product_update.artisan_id
    db_product.category_id = product_update.category_id
    db_product.title = product_update.title
    db_product.description = product_update.description
    db_product.material = product_update.material
    db_product.price = product_update.price
    db_product.stock = product_update.stock
    db_product.production_cost_materials = product_update.production_cost_materials
    db_product.production_cost_labor = product_update.production_cost_labor
    db_product.status = product_update.status
    
    db.commit()
    db.refresh(db_product)
    return db_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if not check_product_ownership(db, db_product, current_user):
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    db.delete(db_product)
    db.commit()
    return None
