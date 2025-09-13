import random
from fastapi import BackgroundTasks, status, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.models import user_model, otp_model
from app.models.user_model import User
from app.models.otp_model import Otp
from app.models.filesMetadata_model import DataFile, FileStatus
from operator import itemgetter
from app.utils.bcrypt_package import hash_password, verify_password
from app.utils.model_to_dict import model_to_dict
from datetime import datetime, timedelta, timezone
from app.utils.send_email import send_otp_email
from app.utils.auth_utils import get_current_user
from sqlalchemy import asc
from app.schemas.queryparser_schema import QueryAsk

from app.utils import validate_text
from app.utils.APIresponse import APIresponse, APIresponseDetail
from fastapi import HTTPException
from app.utils.generate_otp import generate_and_save_otp
from fastapi.security import OAuth2PasswordRequestForm
from app.utils.auth_utils import (
    verify_password,
    create_access_token,
    get_password_hash,
    verify_token,
)
from app.config.jwt_config import settings
from typing import List
from fastapi import UploadFile, File
import os
import shutil
from app.utils.datafiles_utils import handle_file_uploads, save_file_to_disk, create_file_record
import json


async def askQuery(query: QueryAsk, db: Session, token):
    print(query.file_id)
    print(query.query)
    return APIresponse(None, "Received", 200)