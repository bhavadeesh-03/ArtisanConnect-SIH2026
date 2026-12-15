import enum
from sqlalchemy import Column, String, Integer, Enum, DateTime
from sqlalchemy.sql import func
from app.database import Base

class OTPPurpose(str, enum.Enum):
    registration = "registration"
    password_reset = "password_reset"

class OTPVerification(Base):
    __tablename__ = "otp_verifications"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), index=True, nullable=False)
    hashed_otp = Column(String(255), nullable=False)
    purpose = Column(Enum(OTPPurpose), nullable=False)
    
    expires_at = Column(DateTime(timezone=True), nullable=False)
    attempts = Column(Integer, default=0, nullable=False)
    used_at = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
