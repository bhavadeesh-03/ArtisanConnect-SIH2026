from sqlalchemy import text
from app.database import engine, Base
from app.models.otp import OTPVerification

with engine.begin() as conn:
    conn.execute(text("DROP TABLE IF EXISTS otp_verifications CASCADE;"))

print("Table dropped. Recreating...")
Base.metadata.create_all(bind=engine)
print("Recreated.")
