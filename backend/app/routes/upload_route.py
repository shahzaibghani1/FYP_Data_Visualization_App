from fastapi import APIRouter, Depends, BackgroundTasks, Security, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema
from app.controllers import auth_controller
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from fastapi import status
from typing import List
import os
import shutil

bearer_scheme = HTTPBearer()
router = APIRouter(prefix="/data", tags=["Data Ingestion"])

UPLOAD_DIR = "data_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    saved_files = []

    if len(files) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 files allowed at a time")

    for file in files:
        # Check file size (<= 5 MB)
        contents = await file.read()
        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File {file.filename} exceeds 5MB limit")

        # Reset file pointer after reading
        await file.seek(0)

        # Save file
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        saved_files.append({"filename": file.filename, "path": file_path})

    return {"message": "Files uploaded successfully", "files": saved_files}
