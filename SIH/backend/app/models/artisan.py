import enum
from sqlalchemy import Column, Integer, String, Enum, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class ArtisanStatus(str, enum.Enum):
    pending = "Pending"
    verified = "Verified"
    suspended = "Suspended"

class Artisan(Base):
    __tablename__ = "artisans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    craft = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    profile_image = Column(String(255), nullable=True)
    details = Column(String(500), nullable=True)
    status = Column(Enum(ArtisanStatus), default=ArtisanStatus.pending, nullable=False)

    # Relationships
    user = relationship("User", back_populates="artisan_profile")
    products = relationship("Product", back_populates="artisan", cascade="all, delete-orphan")
