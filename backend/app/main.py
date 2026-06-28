from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.seed import seed_database
from app.routes import auth, employees, groups, events, performance, training, documents, dashboard

app = FastAPI(
    title=settings.app_name,
    description="Secure digital platform for managing employee records, events, and organizational data.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(groups.router)
app.include_router(events.router)
app.include_router(performance.router)
app.include_router(training.router)
app.include_router(documents.router)
app.include_router(dashboard.router)


@app.on_event("startup")
def on_startup():
    seed_database()


@app.get("/")
def root():
    return {
        "message": "Institutional Digital Records System API",
        "docs": "/docs",
        "version": "1.0.0",
    }
