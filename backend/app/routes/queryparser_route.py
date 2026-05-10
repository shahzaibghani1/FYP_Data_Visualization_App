from fastapi import APIRouter, Depends, BackgroundTasks, Security, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas import auth_schema, queryparser_schema
from app.controllers import auth_controller, datafiles_controller, queryparser_controller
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
router = APIRouter(tags=["Query Conversion"])

@router.post("/query/ask")
async def ask(query: queryparser_schema.QueryAsk, db: AsyncSession = Depends(get_db), token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await queryparser_controller.askQuery(query, db,token)

@router.post("/fetch")
async def fetchChat(chats: queryparser_schema.ChatFetch, db: AsyncSession = Depends(get_db), token: HTTPAuthorizationCredentials = Security(bearer_scheme)):
    return await queryparser_controller.fetchChat(chats, db,token)