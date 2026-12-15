import secrets
import bcrypt

def generate_secure_otp(length: int = 6) -> str:
    """Generate a secure numeric OTP of the specified length."""
    return ''.join(secrets.choice('0123456789') for _ in range(length))

def hash_otp(otp: str) -> str:
    """Hash the OTP using bcrypt."""
    return bcrypt.hashpw(otp.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_otp_hash(plain_otp: str, hashed_otp: str) -> bool:
    """Verify a plain OTP against its hash."""
    try:
        return bcrypt.checkpw(plain_otp.encode('utf-8'), hashed_otp.encode('utf-8'))
    except ValueError:
        return False
