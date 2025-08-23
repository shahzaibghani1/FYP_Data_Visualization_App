from fastapi import FastAPI
from app.routes import auth_route
from app.core.database import Base, engine
from app.models import user_model, otp_model
from fastapi.middleware.cors import CORSMiddleware

from app.models import filesMetadata_model
from app.routes import datafiles_route

Base.metadata.create_all(bind=engine)
app = FastAPI()

origins = ["http://localhost:5173"]

app.add_middleware(CORSMiddleware, allow_origins=origins,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


@app.get("/")
async def root():
    return {"Hello World"}


routers = [auth_route.router, datafiles_route.router]

for router in routers:
    app.include_router(router)
