from decimal import Decimal
import os
import shutil
import uuid
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException
from app.models.filesMetadata_model import DataFile, FileStatus
import pandas as pd
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, desc, text
import requests
import re
from app.models.chat_history_model import ChatHistory

from datetime import datetime
from typing import Any, Dict, List
import json
import google.generativeai as genai

genai.configure(api_key="AIzaSyBH34Mcp5pysCukrmCgl9c6Q19DbOf0pCQ")

async def call_gemini_model(prompt: str, model: str = "gemini-2.5-flash") -> str:
    try:
        model = genai.GenerativeModel(model)
        response = model.generate_content(prompt)
        
        if not response.text:
            raise HTTPException(
                status_code=500,
                detail="Gemini API returned empty response"
            )
            
        return response.text.strip()
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Gemini API error: {str(e)}"
        )


async def getSchemaOfFile (file_id: str, db: AsyncSession):
    try:
        schema = await db.execute(text("SELECT file_schema from file_data where file_id=:file_id"), {"file_id": file_id})
        schemaData = schema.scalar_one_or_none()
        if schemaData is None:
            return {}
        elif schemaData is not None:
            return schemaData
    except Exception as e:
        # Catch any other unexpected errors (e.g., database connection issues)
        return {}

async def get_file_data_sample(file_id: str, db: AsyncSession):
    data_sample_query = text("""
        SELECT file_data -> 0 as sample_object
        FROM files_metadata
        WHERE file_id = :file_id
    """)
    try:
        result = await db.execute(data_sample_query, {"file_id": file_id})
        sample_data = result.scalar_one_or_none()
        if sample_data is None:
            raise HTTPException(
                status_code=404,
                detail=f"File with ID {file_id} not found or file_data array is empty."
            )  
        if sample_data is not None:
            return sample_data
        else:
            return {}

    except HTTPException:
        # Re-raise the HTTP exceptions we created
        raise
    except Exception as e:
        # Catch any other unexpected errors (e.g., database connection issues)
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while fetching the data sample: {str(e)}"
        )
    
def analyze_json_schema(sample_object: Dict[str,Any])->List[str]:
    schema_description_lines = []
    for key, value in sample_object.items():
        # Start by checking the native Python type
        native_type = type(value)
        inferred_pg_type = "text"  # Default fallback

        if value is None:
            # If the value is null, we can't infer its type. Mark it as unknown.
            inferred_pg_type = "unknown"
        elif native_type == bool:
            inferred_pg_type = "boolean"
        elif native_type == int:
            inferred_pg_type = "integer"
        elif native_type == float:
            inferred_pg_type = "numeric"
        elif native_type == dict:
            inferred_pg_type = "jsonb"
        elif native_type == list:
            inferred_pg_type = "jsonb"  # Array of items is also JSONB
        elif native_type == str:
            # The complex case: it's a string, but what does it represent?
            inferred_pg_type = infer_type_from_string(value)
        else:
            # For any other type (e.g., datetime object if already parsed), default to text
            inferred_pg_type = "text"

        schema_description_lines.append(f"{key} ({inferred_pg_type})")

    return schema_description_lines

def infer_type_from_string(value: str) -> str:
    """
    Attempts to infer the actual data type of a string value by trying to cast it.
    Order of checks is important: try integer before float, etc.
    Now includes heuristic checks for common date patterns containing '-' or '/'.
    """
    # Check for boolean (case-insensitive)
    if value.lower() in ('true', 'false'):
        return "boolean"

    # Check for NULL SQL value
    if value.lower() == 'null':
        return "unknown"

    # Check for integer
    try:
        int(value)
        # It's an integer if the cast works and doesn't have a decimal point
        if '.' not in value:
            return "integer"
    except ValueError:
        pass  # Not an integer, move on

    # Check for numeric (float)
    try:
        float(value)
        return "numeric"
    except ValueError:
        pass  # Not a numeric, move on

    # Check for ISO date/datetime format (e.g., '2023-12-05', '2023-12-05T14:30:00Z')
    # This is a common format for dates in JSON
    date_formats = [
        '%Y-%m-%d',           # e.g., 2023-12-05
        '%Y-%m-%dT%H:%M:%S',  # e.g., 2023-12-05T14:30:00
        '%Y-%m-%dT%H:%M:%SZ', # e.g., 2023-12-05T14:30:00Z
        '%Y-%m-%d %H:%M:%S',  # e.g., 2023-12-05 14:30:00
        '%d-%m-%Y',           # e.g., 05-12-2023 (DMY)
        '%m-%d-%Y',           # e.g., 12-05-2023 (MDY)
        '%d/%m/%Y',           # e.g., 05/12/2023 (DMY)
        '%m/%d/%Y',           # e.g., 12/05/2023 (MDY)
        '%Y/%m/%d',           # e.g., 2023/12/05 (YMD)
        '%d.%m.%Y',           # e.g., 05.12.2023 (DMY)
        '%m.%d.%Y',           # e.g., 12.05.2023 (MDY)
    ]
    
    for date_format in date_formats:
        try:
            datetime.strptime(value, date_format)
            return "timestamp"  # Found a matching date format
        except ValueError:
            continue  # Try the next format

    # NEW HEURISTIC: Check if the string "looks like" a date but isn't in a standard format
    # This is a fallback for values wrapped in quotes that we can't parse with strptime
    if looks_like_date(value):
        return "timestamp"

    # If all checks fail, it's just a plain text string
    return "text"

def looks_like_date(value: str) -> bool:
    """
    A heuristic function to check if a string looks like it's supposed to be a date
    based on the presence of common date separators and digit patterns.
    """
    # Check for common date separators
    has_date_separators = any(sep in value for sep in ['-', '/', '.'])
    
    # Check if the string is mostly digits and separators
    # This matches patterns like "2023-12-05", "12/05/2023", "05.12.2023"
    import re
    # Regex pattern: digits followed by a separator, repeated, ending with digits
    # Matches: YYYY-MM-DD, DD-MM-YYYY, MM/DD/YY, etc.
    date_pattern = re.compile(r'^\d+[-/\.]\d+[-/\.]\d+$')
    
    # Also check for patterns with time components: YYYY-MM-DD HH:MM:SS
    datetime_pattern = re.compile(r'^\d+[-/\.]\d+[-/\.]\d+[T\s]\d+:\d+:\d+')
    
    is_date_like = (
        has_date_separators and 
        (bool(date_pattern.match(value)) or bool(datetime_pattern.match(value)))
    )
    
    # Additional check: if it has 4 digits (likely a year) and separators, it's probably a date
    has_four_digit_year = any(len(part) == 4 and part.isdigit() for part in re.split('[-/\.]', value))
    
    return is_date_like or (has_date_separators and has_four_digit_year)
# Use this to construct your prompt dynamically
def build_ultimate_prompt(user_question: str, schema_description: List[str], file_id: str) -> str:
    """
    Constructs a detailed and strict prompt for the LLM to generate PostgreSQL SQL for JSONB data.
    Now includes instructions for validating the user question and returning errors.
    """
    prompt = f"""
### Role:
You are an expert PostgreSQL developer and API validator. Your primary task is to first validate if a natural language question can be translated into a SQL query against the known database schema. If it is valid, you generate the SQL. If not, you provide a clear, helpful error message.

### Database Schema Context:
You are querying a single table: 'files_metadata'.
The table has a JSONB column named 'file_data'. This column contains an array of JSON objects. The keys are case sensitive.
Each object in the array has the following structure and data types. Use this EXACTLY for casting and operations:

{schema_description}

### Validation Instructions - READ FIRST:
Before generating any SQL, you MUST validate the user's question against the schema above. Return a JSON error object ONLY if the question fails validation.

**Return a JSON error object if the question is:**
1.  **Vague or Unclear:** e.g., "Get data", "Show me stuff", "Run a query".
2.  **Asks for non-existent columns:** The question refers to a field not listed in the schema above.
3.  **Impossible or Nonsensical:** e.g., "Find the square root of the country", "What is the average name?".
4.  **Not a Query:** e.g., "How are you?", "Hello", "Thank you".
5.  **Asks for non-query operations:** Any request to INSERT, UPDATE, DELETE, or DROP data.
6.  **Asks for vulnerable or any security related information:** Asking about database name, table name or field name, etc.

**The JSON error object must have this exact structure:**
{{
  "error": true,
  "message": "A clear, helpful error message explaining what was wrong and how to fix it."
}}

### SQL Generation Instructions (If Validation Passes):
If the question is valid, follow these rules to generate the SQL:

1.  **Unpack the Array:** You MUST use `jsonb_array_elements()` in a `CROSS JOIN LATERAL` to unpack the 'file_data' array for querying. I will be providing the file_id so include the keyword "where" file_id = {file_id} at the end of the query.
2.  **Respect Data Types:** You MUST cast extracted JSON values to their correct PostgreSQL data type using the `::` operator based on the schema above.
3.  **Aggregation:** If the question involves summary (e.g., "total", "average", "count per group"), you MUST use the appropriate aggregate function and a `GROUP BY` clause.
4.  **Output:** Return ONLY the raw SQL code. Do not include any markdown formatting, explanations, or text before or after the query. Assign meaningful name to the created columns according to the user needs. Don't return the table name any information related to column name or any sensitive information.

### Example Interactions:

**Example 1 (Invalid Question):**
User Question: "Get data"
Output: {{"error": true, "message": "Your request is too vague. Please specify what data you want to see. For example, you could ask for 'all names and values' or 'the total sales by region'."}}

**Example 2 (Invalid Field):**
User Question: "Show me all salaries"
Output: {{"error": true, "message": "The field 'salary' was not found in the database schema. Available fields are: [id, name, region, country, value, date]. Please refer to these available fields in your question."}}

**Example 3 (Invalid Operation):**
User Question: "Delete everything from Germany"
Output: {{"error": true, "message": "I can only generate queries to select and analyze data (SELECT). I cannot generate queries to delete, update, or insert records."}}

**Example 4 (Valid Question):**
User Question: "What is the total value for each region?"
Output: SELECT elem->>'region' AS region, SUM((elem->>'value')::numeric) AS total_value FROM files_metadata, jsonb_array_elements(file_data) AS elem GROUP BY region;

**Example 5 (Valid Question):**
User Question: "Find all transactions from the EMEA region after October 1st, 2023."
Output: SELECT * FROM files_metadata, jsonb_array_elements(file_data) AS elem WHERE elem->>'region' = 'EMEA' AND (elem->>'date')::timestamp > '2023-10-01';

### Final Instruction:
Your output must be EITHER:
- A JSON error object (if the question is invalid), OR
- A raw SQL query string (if the question is valid).

### Task:
Now, process the following user question:
"{user_question}"

### Output:
"""
    return prompt


async def call_ollama_model(prompt: str, model: str = "granite-code") -> str:
    """
    Calls the Ollama API to generate SQL from a prompt.
    Handles connection errors, timeouts, and API errors.
    """
    url = "http://localhost:11434/api/generate"
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "options": {"temperature": 0.1}
    }

    try:
        response = requests.post(url, json=payload, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        if "response" not in result:
            raise HTTPException(
                status_code=500,
                detail="Invalid response from Ollama: missing 'response' field"
            )
            
        return result["response"].strip()
        
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Ollama service. Please ensure Ollama is running."
        )
    except requests.exceptions.Timeout:
        raise HTTPException(
            status_code=504,
            detail="Ollama request timed out. The model might be taking too long to respond."
        )
    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=500,
            detail=f"Ollama API request failed: {str(e)}"
        )
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Invalid JSON response from Ollama"
        )
    
def validate_sql_query(sql: str) -> Dict[str, Any]:
    """
    Validates if the generated SQL query is safe to execute.
    Removes ```sql markdown and checks for safety.
    Returns a dictionary with validation results.
    """
    if not sql or not sql.strip():
        return {"valid": False, "message": "Empty SQL query generated", "cleaned_sql": ""}
    
    # Clean the SQL query - remove markdown code blocks
    cleaned_sql = clean_sql_query(sql)
    
    if not cleaned_sql:
        return {"valid": False, "message": "Query is empty after cleaning", "cleaned_sql": sql}
    
    sql_lower = cleaned_sql.lower().strip()
    allowed_tables = ["files_metadata"]
    forbidden_keywords = [
        'insert', 'update', 'delete', 'drop', 'truncate', 
        'alter', 'grant', 'revoke', 'create', 'execute',
        'reindex', 'vacuum', 'cluster', 'lock'
    ]

    # Check if query starts with SELECT (after cleaning)
    if not sql_lower.startswith('select'):
        return {
            "valid": False, 
            "message": "Only SELECT queries are allowed. Query does not start with SELECT.",
            "cleaned_sql": cleaned_sql
        }

    # Check for forbidden keywords
    found_forbidden = []
    for keyword in forbidden_keywords:
        # Use regex to find whole words only (avoid false positives)
        if re.search(r'\b' + keyword + r'\b', sql_lower):
            found_forbidden.append(keyword)
    
    if found_forbidden:
        return {
            "valid": False, 
            "message": f"Query contains forbidden operations: {', '.join(found_forbidden)}. Only SELECT queries are permitted.",
            "cleaned_sql": cleaned_sql
        }

    # Check for allowed tables (more flexible check)
    table_found = False
    for table in allowed_tables:
        # Check for table name in various contexts
        table_patterns = [
            f"from {table}",
            f"join {table}",
            f", {table}",
            f" {table} ",
            f" {table},",
            f" {table}."
        ]
        
        if any(pattern in sql_lower for pattern in table_patterns):
            table_found = True
            break
    
    # Allow queries without explicit table reference (e.g., SELECT 1, SELECT NOW())
    if not table_found and not any(pattern in sql_lower for pattern in ['from', 'join']):
        table_found = True  # It's a simple query without FROM clause

    if not table_found:
        return {
            "valid": False, 
            "message": f"Query references unauthorized tables. Only queries on {allowed_tables} are allowed.",
            "cleaned_sql": cleaned_sql
        }

    return {
        "valid": True, 
        "message": "Query is safe to execute",
        "cleaned_sql": cleaned_sql
    }

def clean_sql_query(sql: str) -> str:
    """
    Removes markdown code blocks and extra whitespace from SQL query.
    """
    if not sql:
        return ""
    
    cleaned = sql.strip()
    
    # Remove ```sql and ``` markers
    if cleaned.startswith('```sql'):
        cleaned = cleaned[6:].strip()  # Remove ```sql
    elif cleaned.startswith('```'):
        cleaned = cleaned[3:].strip()  # Remove ```
    
    if cleaned.endswith('```'):
        cleaned = cleaned[:-3].strip()  # Remove trailing ```
    
    # Remove any remaining backticks at start/end
    cleaned = cleaned.strip('`').strip()
    
    # Remove extra whitespace and newlines
    cleaned = ' '.join(cleaned.split())
    
    # Ensure it ends with semicolon (optional, but good practice)
    if not cleaned.endswith(';'):
        cleaned += ';'
    
    return cleaned


def normalize(row):
    new_row = {}
    for k, v in row.items():
        if isinstance(v, Decimal):
            new_row[k] = float(v)     # or str(v)
        else:
            new_row[k] = v
    return new_row


async def execute_sql_query(db: AsyncSession, sql: str) -> List[Dict[str, Any]]:
    """
    Executes the SQL query on the database and returns results.
    Handles database errors and connection issues.
    """
    
    if not sql:
        raise HTTPException(status_code=400, detail="No SQL query provided to execute")

    try:
        result = await db.execute(text(sql))
        rows = result.mappings().all()
        return [normalize(row) for row in rows]
        
    except Exception as e:
        error_msg = str(e).lower()
        
        if "syntax error" in error_msg:
            raise HTTPException(
                status_code=400,
                detail=f"SQL syntax error: {str(e)}. Please check the generated query."
            )
        elif "connection" in error_msg or "timeout" in error_msg:
            raise HTTPException(
                status_code=503,
                detail="Database connection error. Please try again later."
            )
        elif "does not exist" in error_msg:
            raise HTTPException(
                status_code=400,
                detail=f"Database object error: {str(e)}. The table or column may not exist."
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"Database execution failed: {str(e)}"
            )
        
async def saveDataInChat(user_id, file_id, user_query, query_response, chat_type, db:AsyncSession):
    try:
        newChat = ChatHistory(user_id = user_id, datafile_id=file_id, user_query=user_query, query_response=query_response, chat_type=chat_type)
        db.add(newChat)
        await db.commit()
    except Exception as e:
        print(e)