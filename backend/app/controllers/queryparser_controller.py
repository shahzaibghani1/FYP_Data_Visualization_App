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
from app.utils.auth_utils import get_current_user, verify_token
from sqlalchemy import asc
from app.schemas.queryparser_schema import QueryAsk, ChatFetch

from app.utils import validate_text
from app.utils.APIresponse import APIresponse, APIresponseDetail
from fastapi import HTTPException
from app.utils.generate_otp import generate_and_save_otp
from fastapi.security import OAuth2PasswordRequestForm
from app.config.jwt_config import settings
from typing import List
from fastapi import UploadFile, File
import os
import shutil
from app.utils.queryparser_utils import get_file_data_sample, analyze_json_schema, build_ultimate_prompt, call_ollama_model,validate_sql_query, execute_sql_query, call_gemini_model, getSchemaOfFile, saveDataInChat
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc, text
import requests
from fastapi import FastAPI, HTTPException


async def askQuery(query: QueryAsk, db: AsyncSession, token):
    # sample = await get_file_data_sample(query.file_id, db)
    # print(sample)
    # sample_description = analyze_json_schema(sample)
    # schema_description = ", ".join(sample_description)
    # print(schema_description)
    user = verify_token(token.credentials)
    schema = await getSchemaOfFile(query.file_id, db)
    if schema is None:
        sample = await get_file_data_sample(query.file_id, db)
        sample_description = analyze_json_schema(sample)
        schema = ", ".join(sample_description)
    prompt = build_ultimate_prompt(query.query, schema, query.file_id)
    sqlQuery = await call_gemini_model(prompt)
    print(sqlQuery)
    validated_query = validate_sql_query(sqlQuery)
    print(validated_query)
    if validated_query['valid'] == True:
        query_data = await execute_sql_query(db,validated_query['cleaned_sql'])
        await saveDataInChat(user["user_id"], query.file_id, query.query, query_data, "data", db)
        return APIresponse(query_data, "Success", 200)
    elif validated_query['valid'] == False:
        error_message = "Query is not valid. Try a valid query"
        await saveDataInChat(user["user_id"], query.file_id, query.query, error_message, "error",  db)
        return APIresponse(None,validated_query['message'],400)


async def fetchChat(chats: ChatFetch, db: AsyncSession, token):
    data_sample_query = text("""
        SELECT *
        FROM chat_history
        WHERE datafile_id = :file_id AND user_id = :user_id 
    """)
    try:
        result = await db.execute(data_sample_query, {"file_id": chats.file_id, "user_id" : chats.user_id})
        sample_data = result.mappings().all()
        data = [dict(row) for row in sample_data]
        if sample_data is None:
            raise HTTPException(
                status_code=404,
                detail=f"File with ID {chats.file_id} not found or file_data array is empty."
            )  
        if sample_data is not None:
            return APIresponse(data, "Chats Retrived Successfully", 200)
        else:
            return {}

    except HTTPException:
        # Re-raise the HTTP exceptions we created
        raise
    except Exception as e:
        # Catch any other unexpected errors (e.g., database connection issues)
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while fetching the chats: {str(e)}"
        )
    