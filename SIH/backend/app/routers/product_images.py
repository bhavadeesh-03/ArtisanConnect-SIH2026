import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.product import Product
from app.models.product_image import ProductImage
from app.models.user import User
from app.schemas.product_image import ProductImageResponse
from app.services.auth import get_current_user
from app.routers.products import check_product_ownership
# pyrefly: ignore [missing-import]
from supabase import create_client, Client

router = APIRouter(prefix="/products", tags=["Product Images"])

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client | None = None
if SUPABASE_URL and SUPABASE_KEY:
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

MAX_IMAGE_SIZE = 5 * 1024 * 1024 # 5 MB
ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"]

@router.post("/{product_id}/images", response_model=ProductImageResponse, status_code=status.HTTP_201_CREATED)
async def create_product_image(
    product_id: int, 
    file: UploadFile = File(...),
    is_primary: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not configured")

    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if not check_product_ownership(db, product, current_user):
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file format. Allowed formats: JPEG, PNG, WEBP.")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 5 MB.")

    if is_primary:
        db.query(ProductImage).filter(ProductImage.product_id == product_id).update({"is_primary": False})
        db.commit()

    file_ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    unique_id = str(uuid.uuid4())
    storage_path = f"products/{product_id}/{unique_id}.{file_ext}"

    try:
        supabase.storage.from_("product-images").upload(
            file=file_bytes,
            path=storage_path,
            file_options={"content-type": file.content_type}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload image to storage: {str(e)}")

    public_url = supabase.storage.from_("product-images").get_public_url(storage_path)

    new_image = ProductImage(
        product_id=product_id,
        image_url=public_url,
        is_primary=is_primary
    )
    db.add(new_image)
    db.commit()
    db.refresh(new_image)
    return new_image

@router.get("/{product_id}/images", response_model=List[ProductImageResponse])
def get_product_images(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    return db.query(ProductImage).filter(ProductImage.product_id == product_id).all()

@router.delete("/{product_id}/images/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product_image(
    product_id: int, 
    image_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not configured")

    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if not check_product_ownership(db, product, current_user):
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    image = db.query(ProductImage).filter(ProductImage.id == image_id, ProductImage.product_id == product_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Product image not found")

    storage_path = image.image_url.split("product-images/")[-1] if "product-images/" in image.image_url else None
    
    if storage_path:
        try:
            res = supabase.storage.from_("product-images").remove([storage_path])
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to delete image from storage: {str(e)}")

    db.delete(image)
    db.commit()
    return None
