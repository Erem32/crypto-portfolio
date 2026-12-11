import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .db import Base, engine
from .routers import auth, market, orders, portfolio

app = FastAPI(title="Crypto Portfolio Simulator API")


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://peaceful-cascaron-37d88b.netlify.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


app.include_router(auth.router)
app.include_router(portfolio.router)
app.include_router(market.router)
app.include_router(orders.router)


logger = logging.getLogger(__name__)


@app.get("/health")
def health():
    """Liveness: the process is up. Never touches the database, so frequent
    uptime pings don't keep a serverless database awake."""
    return {"status": "ok"}


@app.get("/health/ready")
def ready():
    """Readiness: the app can reach its database."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except SQLAlchemyError:
        logger.exception("Database readiness check failed")
        return JSONResponse(
            status_code=503, content={"status": "unavailable", "database": "down"}
        )
    return {"status": "ok", "database": "ok"}
