from pydantic import BaseModel, EmailStr


class AuthSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class AuthSignin(BaseModel):
    email: EmailStr
    password: str

class AuthSigninwithGoogle(BaseModel):
    name: str
    email: EmailStr
    id: str


class AuthVerifyOTP(BaseModel):
    email: EmailStr
    otp: str
    purpose: str


class AuthVerifyEmail(BaseModel):
    email: EmailStr


class AuthResetPassword(BaseModel):
    password: str

class AuthResendOTP(BaseModel):
    email: EmailStr
    purpose: str

    class Config:
        from_attributes = True
