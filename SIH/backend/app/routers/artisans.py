from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Response
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.artisan import Artisan
from app.models.user import User, UserRole
from app.schemas.artisan import ArtisanCreate, ArtisanResponse
from app.services.auth import get_current_user
from app.services.local_ai_service import enhance_image_local

router = APIRouter(prefix="/artisans", tags=["Artisans"])

@router.post("/enhance-image")
async def enhance_image_endpoint(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    import logging
    logger = logging.getLogger("uvicorn.error")
    logger.info(f"[1] Endpoint received request. User: {current_user.id}, File: {file.filename}, MIME: {file.content_type}")
    
    if current_user.role not in [UserRole.artisan, UserRole.admin]:
        raise HTTPException(status_code=403, detail="Not enough permissions to enhance images")

    # Validate image size (e.g., max 5MB)
    MAX_FILE_SIZE = 5 * 1024 * 1024
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Image size exceeds 5MB limit")

    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image")

    from fastapi.concurrency import run_in_threadpool
    import asyncio
    from app.services.image_enhancer import get_enhancer_provider
    
    try:
        provider = get_enhancer_provider()
        enhanced_bytes = await asyncio.wait_for(
            run_in_threadpool(provider.enhance_product, file_bytes, file.content_type, file.filename),
            timeout=60.0 # Increased for external API latency
        )
        return Response(content=enhanced_bytes, media_type=file.content_type)
    except asyncio.TimeoutError:
        logger.error("Endpoint error: AI enhancement timed out.")
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="AI enhancement took too long and timed out."
        )
    except Exception as e:
        logger.error(f"Endpoint error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )



@router.post("/", response_model=ArtisanResponse, status_code=status.HTTP_201_CREATED)
def create_artisan(
    artisan: ArtisanCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only allow "artisan" or "admin" roles to create an artisan profile
    if current_user.role not in [UserRole.artisan, UserRole.admin]:
        raise HTTPException(status_code=403, detail="Not enough permissions to create artisan profile")
        
    # An artisan can only create a profile for themselves
    if current_user.role == UserRole.artisan and artisan.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot create artisan profile for another user")
        
    user = db.query(User).filter(User.id == artisan.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    existing_artisan = db.query(Artisan).filter(Artisan.user_id == artisan.user_id).first()
    if existing_artisan:
        raise HTTPException(status_code=409, detail="Artisan profile already exists for this user")
        
    new_artisan = Artisan(
        user_id=artisan.user_id,
        craft=artisan.craft,
        state=artisan.state,
        profile_image=artisan.profile_image,
        details=artisan.details,
        status=artisan.status
    )
    db.add(new_artisan)
    db.commit()
    db.refresh(new_artisan)
    return new_artisan

@router.get("/", response_model=List[ArtisanResponse])
def get_artisans(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Artisan).offset(skip).limit(limit).all()

@router.get("/{artisan_id}", response_model=ArtisanResponse)
def get_artisan(artisan_id: int, db: Session = Depends(get_db)):
    artisan = db.query(Artisan).filter(Artisan.id == artisan_id).first()
    if not artisan:
        raise HTTPException(status_code=404, detail="Artisan not found")
    return artisan

@router.put("/{artisan_id}", response_model=ArtisanResponse)
def update_artisan(
    artisan_id: int, 
    artisan_update: ArtisanCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_artisan = db.query(Artisan).filter(Artisan.id == artisan_id).first()
    if not db_artisan:
        raise HTTPException(status_code=404, detail="Artisan not found")
        
    # Only owner or admin can update
    if current_user.role != UserRole.admin and db_artisan.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    if db_artisan.user_id != artisan_update.user_id:
        # If changing the user_id, check permissions
        if current_user.role != UserRole.admin:
            raise HTTPException(status_code=403, detail="Cannot change user_id of artisan profile")
            
        user = db.query(User).filter(User.id == artisan_update.user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        existing_artisan = db.query(Artisan).filter(Artisan.user_id == artisan_update.user_id).first()
        if existing_artisan:
            raise HTTPException(status_code=409, detail="Artisan profile already exists for this user")
            
    db_artisan.user_id = artisan_update.user_id
    db_artisan.craft = artisan_update.craft
    db_artisan.state = artisan_update.state
    db_artisan.profile_image = artisan_update.profile_image
    db_artisan.details = artisan_update.details
    db_artisan.status = artisan_update.status
    
    db.commit()
    db.refresh(db_artisan)
    return db_artisan

@router.delete("/{artisan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_artisan(
    artisan_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_artisan = db.query(Artisan).filter(Artisan.id == artisan_id).first()
    if not db_artisan:
        raise HTTPException(status_code=404, detail="Artisan not found")
        
    # Only owner or admin can delete
    if current_user.role != UserRole.admin and db_artisan.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    db.delete(db_artisan)
    db.commit()
    return None
