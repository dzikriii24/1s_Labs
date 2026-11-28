from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.session import engine, Base, SessionLocal, ensure_schema_migrations
from app.database.seed import initialize_database_seed
from app.api import (
    auth,
    dashboard,
    discovery,
    domains,
    technology,
    security,
    history,
    export,
    settings as settings_router,
    access,
    assessments,
    backlinks,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_schema_migrations()
    db = SessionLocal()
    try:
        initialize_database_seed(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="WPScout by 1sLabs — Website Intelligence & Access Management API",
    description="Discover. Analyze. Manage. Public WordPress Discovery, Technology Intelligence, Security Insights & Authorized Access Management.",
    version="1.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(discovery.router)
app.include_router(domains.router)
app.include_router(technology.router)
app.include_router(security.router)
app.include_router(history.router)
app.include_router(export.router)
app.include_router(settings_router.router)
app.include_router(access.router)
app.include_router(assessments.router)
app.include_router(backlinks.router)
app.include_router(history.activity_router)


@app.get("/api")
@app.get("/api/")
@app.get("/api/health")
def health_check():
    return {
        "status": "operational",
        "product": "WPScout",
        "brand": "1sLabs",
        "tagline": "Discover. Analyze. Manage.",
        "version": "1.2.0",
        "docs_url": "https://wpscout.1slabs.my.id/api/docs",
    }

