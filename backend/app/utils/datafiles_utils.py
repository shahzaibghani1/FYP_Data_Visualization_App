import os
import shutil
import uuid
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException
from app.models.filesMetadata_model import DataFile, FileStatus
from app.models.file_data_model import FileData
import pandas as pd
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc, text
from app.utils.model_to_dict import model_to_dict
from app.utils.queryparser_utils import analyze_json_schema, infer_type_from_string, looks_like_date


UPLOAD_DIR = "data_files"


def process_file(file, filename: str):
    file_ext = filename.split('.')[-1].lower()

    try:
        if file_ext == "csv":
            df = pd.read_csv(file, on_bad_lines='skip', engine='python')
            df = df.dropna(how="all")  # ✅ remove empty rows
            return json.loads(df.to_json(orient="records"))
        elif file_ext in ["xlsx", "xls"]:
            df = pd.read_excel(file)
            df = df.dropna(how="all")  # ✅ remove empty rows
            return json.loads(df.to_json(orient="records"))
        elif file_ext == "json":
            return json.load(file)  # already dict/list
        else:
            raise ValueError("Unsupported file type")
    except Exception as e:
        raise ValueError(f"Error processing file: {str(e)}")


def save_file_to_disk(file: UploadFile, user_id: str):
    """Save uploaded file, return stored filename and JSON data."""
    user_dir = os.path.join(UPLOAD_DIR, user_id)
    os.makedirs(user_dir, exist_ok=True)

    stored_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(user_dir, stored_filename)

    # Save to disk
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Process file for JSON content
    with open(file_path, "rb") as f:
        json_data = process_file(f, file.filename)

    return stored_filename, json_data


async def create_file_record(
    db: AsyncSession,
    user_id: str,
    original_filename: str,
    stored_filename: str,
    file_size: int,
    file_type: str,
    file_data: str,
):
    """Insert a file record into the DB with processed JSON data."""
    new_file = DataFile(
        user_id=user_id,
        original_filename=original_filename,
        stored_filename=stored_filename,
        file_size=file_size,
        file_type=file_type,
        status=FileStatus.active,
        file_data= file_data,  # ✅ store processed data
    )
    db.add(new_file)
    await db.commit()
    await db.refresh(new_file)
    newFileData = model_to_dict(new_file)
    newFile = FileData(user_id=user_id , file_id=newFileData["file_id"] ,file_content=file_data)
    db.add(newFile)
    await db.commit()
    await db.refresh(newFile)
    first_sample_data = newFile.file_content[0]
    schema = analyze_json_schema(first_sample_data)
    schemaString = ", ".join(schema)
    await db.execute(text("UPDATE file_data SET file_schema= :schema WHERE id = :id "), {"schema": schemaString, "id": newFile.id})
    await db.commit()
    return new_file


async def handle_file_uploads(db: AsyncSession, files: list[UploadFile], user_id: str):
    """Validate, save files, and insert DB records."""
    if len(files) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 files allowed at a time")

    uploaded_files = []
    for file in files:
        content = file.file.read()
        file_size = len(content)
        file.file.seek(0)

        if file_size > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File {file.filename} exceeds 5MB limit")

        stored_filename, json_data = save_file_to_disk(file, user_id)
        _, ext = os.path.splitext(file.filename)
        ext = ext.lstrip(".")
        file_type = ext or file.content_type

        file_record = await create_file_record(
            db, user_id, file.filename, stored_filename, file_size, file_type, json_data
        )

        uploaded_files.append(file_record)

    return uploaded_files
