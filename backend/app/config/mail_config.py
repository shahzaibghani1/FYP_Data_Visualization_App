from pydantic_settings import BaseSettings
from fastapi_mail import FastMail, ConnectionConfig


class MailSettings(BaseSettings):
    mail_username: str
    mail_password: str
    # mail_from: str
    # mail_port: 587
    # mail_server: str
    # mail_from_name: str
    # mail_starttls: bool
    # mail_ssl_tls: bool
    # use_credentials: bool
    # validate_certs: bool

    class Config:
        env_file = ".env"
        extra = "allow"


settings = MailSettings()

conf = ConnectionConfig(
    MAIL_USERNAME=settings.mail_username,
    MAIL_PASSWORD=settings.mail_password,
    MAIL_FROM=settings.mail_username,
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_FROM_NAME="InsightX",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
)

fastmail = FastMail(conf)
