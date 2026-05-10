from pydantic import BaseModel, EmailStr

class QueryAsk(BaseModel):
    file_id: str
    query: str

class ChatFetch(BaseModel):
    file_id: str
    user_id: str

    class Config:
        from_attributes = True