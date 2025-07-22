from fastapi import FastAPI
from app.routes import auth_route
from app.core.database import Base, engine
from app.models import user_model, otp_model

Base.metadata.create_all(bind=engine)
app = FastAPI()


@app.get("/")
async def root():
    return {"Hello World"}


app.include_router(auth_route.router)
