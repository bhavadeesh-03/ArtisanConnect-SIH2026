from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session 
from app.database import get_db
from app.models.user import User, UserRole
from app.models.otp import OTPVerification, OTPPurpose
from app.schemas.user import UserCreate, UserResponse
from app.schemas.auth import LoginRequest, Token, SendOTPRequest, VerifyOTPRequest, ResetPasswordRequest
from app.utils.security import get_password_hash, verify_password, create_access_token, create_reset_token, verify_reset_token
from app.services.auth import get_current_user
from app.utils.otp import generate_secure_otp, hash_otp, verify_otp_hash
from app.utils.email import send_otp_email

router = APIRouter(prefix="/auth", tags=["Auth"])

def _handle_otp_generation(email: str, purpose: OTPPurpose, db: Session):
    # Check cooldown
    recent_otp = db.query(OTPVerification).filter(
        OTPVerification.email == email,
        OTPVerification.purpose == purpose,
        OTPVerification.created_at >= datetime.now(timezone.utc) - timedelta(seconds=60)
    ).first()
    if recent_otp:
        raise HTTPException(status_code=429, detail="Please wait 60 seconds before requesting a new OTP")

    # Invalidate old OTPs for this purpose and email
    db.query(OTPVerification).filter(
        OTPVerification.email == email,
        OTPVerification.purpose == purpose
    ).update({"used_at": datetime.now(timezone.utc)})
    
    # Generate new
    plain_otp = generate_secure_otp()
    hashed = hash_otp(plain_otp)
    expires = datetime.now(timezone.utc) + timedelta(minutes=5)
    
    new_otp = OTPVerification(
        email=email,
        hashed_otp=hashed,
        purpose=purpose,
        expires_at=expires
    )
    db.add(new_otp)
    db.commit()
    
    # Send email
    send_otp_email(email, plain_otp, purpose.value)


def _verify_otp_logic(email: str, plain_otp: str, purpose: OTPPurpose, db: Session) -> OTPVerification:
    otp_record = db.query(OTPVerification).filter(
        OTPVerification.email == email,
        OTPVerification.purpose == purpose,
        OTPVerification.used_at == None
    ).order_by(OTPVerification.created_at.desc()).first()

    if not otp_record:
        raise HTTPException(status_code=400, detail="No active OTP found. Please request a new one.")
        
    if otp_record.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")
        
    if otp_record.attempts >= 5:
        # Mark as used/blocked
        otp_record.used_at = datetime.now(timezone.utc)
        db.commit()
        raise HTTPException(status_code=400, detail="Maximum verification attempts exceeded.")
        
    otp_record.attempts += 1
    db.commit()

    if not verify_otp_hash(plain_otp, otp_record.hashed_otp):
        raise HTTPException(status_code=400, detail="Invalid OTP.")
        
    return otp_record


@router.post("/register/send-otp")
def register_send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == req.email).first()
    if db_user:
        raise HTTPException(status_code=409, detail="Email already registered")
        
    _handle_otp_generation(req.email, OTPPurpose.registration, db)
    return {"message": "OTP sent successfully"}


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    if user_in.role == UserRole.admin:
        raise HTTPException(status_code=403, detail="Cannot register as admin")
        
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=409, detail="Email already registered")
        
    # Verify OTP
    otp_record = _verify_otp_logic(user_in.email, user_in.otp, OTPPurpose.registration, db)
    
    # Mark OTP as used
    otp_record.used_at = datetime.now(timezone.utc)
    
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        phone=user_in.phone,
        role=user_in.role,
        password_hash=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post("/forgot-password/send-otp")
def forgot_password_send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == req.email).first()
    if db_user:
        _handle_otp_generation(req.email, OTPPurpose.password_reset, db)
    # Always return success to prevent email enumeration
    return {"message": "If the account exists, a password reset OTP has been sent to the registered email."}


@router.post("/forgot-password/verify-otp")
def forgot_password_verify_otp(req: VerifyOTPRequest, db: Session = Depends(get_db)):
    otp_record = _verify_otp_logic(req.email, req.otp, OTPPurpose.password_reset, db)
    otp_record.used_at = datetime.now(timezone.utc)
    db.commit()
    
    reset_token = create_reset_token(req.email)
    return {"reset_token": reset_token}


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    email = verify_reset_token(req.reset_token)
    if not email:
        raise HTTPException(status_code=401, detail="Invalid or expired reset token.")
        
    db_user = db.query(User).filter(User.email == email).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    db_user.password_hash = get_password_hash(req.new_password)
    db.commit()
    return {"message": "Password reset successfully."}


async def get_login_credentials(request: Request):
    content_type = request.headers.get("content-type", "")
    if "application/x-www-form-urlencoded" in content_type:
        form_data = await request.form()
        return form_data.get("username"), form_data.get("password")
    else:
        json_data = await request.json()
        return json_data.get("email"), json_data.get("password")


@router.post("/login", response_model=Token)
def login(
    credentials: tuple = Depends(get_login_credentials),
    db: Session = Depends(get_db)
):
    email, password = credentials
    
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")
        
    user = db.query(User).filter(User.email == email).first()
    
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": str(user.id)})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role.value
        }
    }


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user
