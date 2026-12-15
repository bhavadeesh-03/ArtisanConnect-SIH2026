from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal
from app.models.product import ProductStatus
from typing import List
from app.schemas.product_image import ProductImageResponse

class ProductBase(BaseModel):
    title: str
    description: Optional[str] = None
    material: Optional[str] = None
    price: Decimal
    stock: int = 0
    production_cost_materials: Optional[Decimal] = None
    production_cost_labor: Optional[Decimal] = None
    status: ProductStatus = ProductStatus.draft
    category_id: Optional[int] = None

class ProductCreate(ProductBase):
    artisan_id: int

class ProductResponse(ProductBase):
    id: int
    artisan_id: int
    created_at: datetime
    updated_at: Optional[datetime]
    images: List[ProductImageResponse] = []

    class Config:
        from_attributes = True

class GenerateDescriptionRequest(BaseModel):
    name: str
    category: str
    material: Optional[str] = None
    price: Optional[str] = None
    time_required: Optional[str] = None
    quantity_produced: Optional[str] = None
    cost_materials: Optional[str] = None
    cost_labor: Optional[str] = None
