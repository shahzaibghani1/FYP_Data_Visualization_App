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
from app.utils.queryparser_utils import get_file_data_sample, analyze_json_schema, build_ultimate_prompt, call_ollama_model,validate_sql_query, execute_sql_query, call_gemini_model
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc, text
import requests
from fastapi import FastAPI, HTTPException


async def askQuery(query: QueryAsk, db: AsyncSession, token):
    sample = await get_file_data_sample(query.file_id, db)
    sample_description = analyze_json_schema(sample)
    schema_description = "\n".join(sample_description)
    prompt = build_ultimate_prompt(query.query, schema_description, query.file_id)
    sqlQuery = await call_gemini_model(prompt)
    print(sqlQuery)
    validated_query = validate_sql_query(sqlQuery)
    if validated_query['valid'] == True:
        query_data = await execute_sql_query(db,validated_query['cleaned_sql'])
        print(query_data)
        return APIresponse(sample, "Success", 200)
    return APIresponse({}, "Error", 400)