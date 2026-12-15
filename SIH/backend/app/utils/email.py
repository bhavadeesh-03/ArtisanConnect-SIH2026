import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", SMTP_USERNAME)

def send_otp_email(to_email: str, otp: str, purpose: str):
    """
    Sends an OTP email using standard SMTP.
    Requires SMTP credentials to be set in .env.
    """
    if not SMTP_HOST or not SMTP_USERNAME or not SMTP_PASSWORD:
        print(f"[SMTP ERROR] Missing SMTP configuration. Cannot send email to {to_email}")
        return False

    if purpose == "registration":
        subject = "ArtisanConnect - Email Verification"
        body = f"Your verification OTP is: {otp}\n\nThis OTP expires in 5 minutes.\nIf you did not request this, you can ignore this email."
    elif purpose == "password_reset":
        subject = "ArtisanConnect - Password Reset"
        body = f"Your password reset OTP is: {otp}\n\nThis OTP expires in 5 minutes.\nIf you did not request a password reset, you can ignore this email."
    else:
        subject = "ArtisanConnect - OTP Verification"
        body = f"Your OTP is: {otp}\n\nThis OTP expires in 5 minutes."

    msg = MIMEMultipart()
    msg['From'] = SMTP_FROM_EMAIL
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        # We assume STARTTLS for typical port 587 configuration
        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()
        return True
    except Exception as e:
        print(f"[SMTP ERROR] Failed to send email to {to_email}: {e}")
        return False
