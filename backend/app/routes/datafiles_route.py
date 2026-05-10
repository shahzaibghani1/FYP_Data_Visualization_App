from fastapi import APIRouter, Depends, BackgroundTasks, Security, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema
from app.controllers import auth_controller, datafiles_controller
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from fastapi import status
from typing import List
import os
import shutil
from app.models.filesMetadata_model import DataFile, FileStatus
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc

bearer_scheme = HTTPBearer()
router = APIRouter(prefix="/data", tags=["Data Ingestion"])

UPLOAD_DIR = "data_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...), db: AsyncSession = Depends(get_db), token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await datafiles_controller.uploadDataFiles(files, db,token)

@router.get("/getFiles")
async def getFiles(db: AsyncSession = Depends(get_db), token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await datafiles_controller.getUserFiles(db, token)

@router.get("/files/{file_id}")
async def get_file_data(file_id: str, db: AsyncSession = Depends(get_db), token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await datafiles_controller.getFileData(file_id, db, token)

@router.delete("/delete/{file_id}")
async def soft_delete_file(file_id: str, db: AsyncSession = Depends(get_db),token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await datafiles_controller.deleteFileData(file_id, db, token)

@router.put("/update/{file_id}")
async def update_file_name(file_id: str, payload: dict, db: AsyncSession = Depends(get_db),token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await datafiles_controller.updateFileName(file_id, payload, db, token)