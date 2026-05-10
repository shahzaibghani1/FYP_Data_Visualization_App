import random
from fastapi import BackgroundTasks, status, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.models import user_model, otp_model
from app.models.user_model import User
from app.models.otp_model import Otp
from app.models.filesMetadata_model import DataFile, FileStatus
from app.models.file_data_model import FileData
from operator import itemgetter
from app.utils.bcrypt_package import hash_password, verify_password
from app.utils.model_to_dict import model_to_dict
from datetime import datetime, timedelta, timezone
from app.utils.send_email import send_otp_email
from app.utils.auth_utils import get_current_user
from sqlalchemy import asc, text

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
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc

UPLOAD_DIR = "data_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def uploadDataFiles(files: List[UploadFile], db:AsyncSession, token):
    try:
        # Check if email exists
        user = await get_current_user(token.credentials, db)
        userData = model_to_dict(user)
        uploaded_files = await handle_file_uploads(db, files, userData['user_id'])

        return APIresponse(None, "Files Upload Successfully", 200)
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        print(str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during uploading files: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )
    
async def getUserFiles(db:AsyncSession, token):
    try:
        # Check if email exists
        user = await get_current_user(token.credentials, db)
        userData = model_to_dict(user)
       # Query user files
        stmt = (
            select(DataFile)
            .where(
                DataFile.user_id == userData["user_id"],
                DataFile.status == "active",
            )
            .order_by(asc(DataFile.upload_date))
        )
        result = await db.execute(stmt)

        # Extract all rows (scalars for model objects)
        files = result.scalars().all()

        # Convert models to dicts
        files_dict = [model_to_dict(file) for file in files]

        return APIresponse(files_dict, "Files Fetched Successfully", 200)
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        print(str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during uploading files: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )
    
async def getFileData(file_id,db:AsyncSession, token):
    try:
        user = await get_current_user(token.credentials, db)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        file_record_query = await db.execute(select(DataFile).where(DataFile.file_id==file_id))
        file_record = file_record_query.scalar_one_or_none()
        if not file_record:
            raise HTTPException(status_code=404, detail="File not found")
        data = file_record.file_data
        return APIresponse(data, "File Data Fetched Successfully", 200)
    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        print(str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during fetching file data: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )
    
async def deleteFileData(file_id,db:AsyncSession, token):
    try:
        file_record_query = await db.execute(select(DataFile).where(DataFile.file_id == file_id))
        file_record = file_record_query.scalar_one_or_none()
        if not file_record:
            raise HTTPException(status_code=404, detail="File not found")
        if file_record.status == FileStatus.deleted:
            raise HTTPException(status_code=400, detail="File already deleted")
        file_record.status = FileStatus.deleted
        await db.commit()
        await db.refresh(file_record)

    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        print(str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during deleting file: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )
    
async def updateFileName(file_id, payload, db:AsyncSession, token):
    try:
        new_name = payload.get("name")
        if not new_name:
            return APIresponse(None, "No Updated Name provided", 400)
        sql = text("""
                UPDATE files_metadata
                SET original_filename = :new_name
                WHERE file_id = :file_id
                RETURNING file_id, original_filename;
                """)

        result = await db.execute(sql, {"new_name": new_name, "file_id": file_id})
        await db.commit()

        return APIresponse(None, "File Name Updated Successfully", 200)

    except HTTPException:
        # Re-raise HTTPException as it's intentional
        raise

    except Exception as e:
        # Rollback in case of any error
        await db.rollback()
        print(str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=APIresponseDetail(
                None,
                f"An error occurred during updating the file name: {str(e)}",
                status.HTTP_500_INTERNAL_SERVER_ERROR,
            ),
        )

