import random
from fastapi import BackgroundTasks
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.models import user_model, otp_model
from app.models.user_model import User
from operator import itemgetter
from app.utils.bcrypt_package import hash_password, verify_password
from app.utils.model_to_dict import model_to_dict
from datetime import datetime, timedelta, timezone
from app.utils.send_email import send_otp_email

from app.utils import validate_text
from app.utils.APIresponse import APIresponse, APIresponseDetail
from fastapi import HTTPException


async def signUp(user, db: Session, background_tasks: BackgroundTasks):
    data = user.model_dump()  # or user.dict()
    name, email, password = itemgetter("name", "email", "password")(data)

    email_exist = db.query(User).filter(User.email == email.lower()).first()
    if email_exist:
        raise HTTPException(
            status_code=409,
            detail=APIresponseDetail(
                None, "Account Already Exist. Login to Continue", 409
            ),
        )

    encrypted_password = hash_password(password)
    new_user = user_model.User(
        name=name, email=email.lower(), password=encrypted_password
    )

    otp = f"{random.randint(100000, 999999)}"
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    otp_entry = {
        "user_id": new_user.id,
        "otp_code": otp,
        "purpose": "verify",
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
    }
    new_otp = otp_model.Otp(**otp_entry)
    db.add(new_otp)
    db.commit()
    db.refresh(new_otp)
    background_tasks.add_task(send_otp_email, email, otp)
    return JSONResponse(
        content={
            "msg": "Registered Successfully, Please Verify your account",
            "data": {"user_id": new_user.id},
        },
        status_code=201,
        background=background_tasks,
    )
