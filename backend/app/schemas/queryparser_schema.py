from pydantic import BaseModel, EmailStr

class QueryAsk(BaseModel):
    file_id: str
    query: str

    class Config:
        from_attributes = True