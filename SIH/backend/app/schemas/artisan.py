from pydantic import BaseModel
from typing import Optional
from app.models.artisan import ArtisanStatus

class ArtisanBase(BaseModel):
    craft: Optional[str] = None
    state: Optional[str] = None
    profile_image: Optional[str] = None
    details: Optional[str] = None
    status: ArtisanStatus = ArtisanStatus.pending

class ArtisanCreate(ArtisanBase):
    user_id: int

class ArtisanResponse(ArtisanBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True
