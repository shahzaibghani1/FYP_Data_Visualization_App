from app.config.mail_config import fastmail
from fastapi_mail import MessageSchema


async def send_otp_email(email: str, otp: str):
    subject = "Your OTP Code"
    body = f"Your OTP code is: <b>{otp}</b>. It will expire in 10 minutes."
    message = MessageSchema(
        subject=subject, recipients=[email], body=body, subtype="html"
    )
    try:
        print(f"Attempting to send email to {email} with OTP {otp}")
        await fastmail.send_message(message)
        print("Email sent successfully")
    except Exception as e:
        print(f"Failed to send email: {e}")
