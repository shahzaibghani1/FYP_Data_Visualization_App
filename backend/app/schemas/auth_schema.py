from pydantic import BaseModel, EmailStr


class AuthSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class AuthSignin(BaseModel):
    email: EmailStr
    password: str


class AuthVerifyOTP(BaseModel):
    email: EmailStr
    otp: str
    purpose: str

class AuthVerifyEmail(BaseModel):
    email: EmailStr

class AuthResetPassword(BaseModel):
    password: str

    class Config:
        from_attributes = True
