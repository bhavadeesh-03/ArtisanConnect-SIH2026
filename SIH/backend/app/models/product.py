import enum
from sqlalchemy import Column, Integer, String, Numeric, Enum, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class ProductStatus(str, enum.Enum):
    draft = "Draft"
    pending = "Pending"
    approved = "Approved"
    rejected = "Rejected"
    active = "Active"
    out_of_stock = "Out of Stock"

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    artisan_id = Column(Integer, ForeignKey("artisans.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=True)
    material = Column(String(150), nullable=True)
    
    price = Column(Numeric(10, 2), nullable=False)
    stock = Column(Integer, default=0, nullable=False)
    
    production_cost_materials = Column(Numeric(10, 2), nullable=True)
    production_cost_labor = Column(Numeric(10, 2), nullable=True)
    
    status = Column(Enum(ProductStatus), default=ProductStatus.draft, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    artisan = relationship("Artisan", back_populates="products")
    category = relationship("Category", back_populates="products")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan")
