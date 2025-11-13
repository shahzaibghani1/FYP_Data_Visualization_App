from fastapi import FastAPI
from app.routes import auth_route, datafiles_route, queryparser_route
from app.core.database import Base, engine
from app.models import user_model, otp_model, file_data_model, chat_history_model, filesMetadata_model, graphs_model, logs_model
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()

@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


origins = ["http://localhost:5173"]

app.add_middleware(CORSMiddleware, allow_origins=origins,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


@app.get("/")
async def root():
    return {"Hello World"}


routers = [auth_route.router, datafiles_route.router, queryparser_route.router]

for router in routers:
    app.include_router(router)
