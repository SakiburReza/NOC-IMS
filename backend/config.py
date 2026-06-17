import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    # ── Security ──────────────────────────────────────────────────────────────
    # IMPORTANT: Change SECRET_KEY and JWT_SECRET_KEY before deploying!
    SECRET_KEY         = os.environ.get("SECRET_KEY",     "CHANGE-ME-bsccl-noc-ims-2026")
    JWT_SECRET_KEY     = os.environ.get("JWT_SECRET_KEY", "CHANGE-ME-jwt-bsccl-noc-2026")
    JWT_ACCESS_TOKEN_EXPIRES  = timedelta(hours=12)   # Token valid 12 hrs (one shift)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)

    # ── Database ──────────────────────────────────────────────────────────────
    # Default: SQLite (zero config). Switch to PostgreSQL for production:
    # postgresql://user:password@localhost:5432/noc_ims
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        f"sqlite:///{os.path.join(BASE_DIR, 'noc_ims.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ── App ───────────────────────────────────────────────────────────────────
    APP_NAME    = "NOC-IMS"
    BSCCL_NAME  = "Bangladesh Submarine Cable Company Limited"
