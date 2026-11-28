from sqlalchemy import create_engine, text, inspect
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema_migrations() -> None:
    """
    Safely applies non-destructive additive column migrations for existing tables
    across SQLite and MySQL/MariaDB.
    """
    additive_columns = [
        ("wpscout_security_findings", "evidence", "TEXT NULL"),
        ("wpscout_security_findings", "assessment_run_id", "INTEGER NULL"),
        ("wpscout_security_findings", "potential_impact", "TEXT NULL"),
        ("wpscout_security_findings", "finding_status", "VARCHAR(32) NOT NULL DEFAULT 'Open'"),
        ("wpscout_website_connections", "website_name", "VARCHAR(255) NULL"),
        ("wpscout_website_connections", "granted_permissions_json", "TEXT NULL"),
        ("wpscout_website_connections", "publishing_capabilities_json", "TEXT NULL"),
        ("wpscout_website_connections", "last_synced_at", "DATETIME NULL"),
    ]
    try:
        inspector = inspect(engine)
        existing_tables = set(inspector.get_table_names())
        for table_name, col_name, col_ddl in additive_columns:
            if table_name not in existing_tables:
                continue
            cols = {c["name"] for c in inspector.get_columns(table_name)}
            if col_name not in cols:
                with engine.begin() as conn:
                    conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_ddl}"))
    except Exception:
        pass


def test_database_connection() -> dict:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db_type = "SQLite" if settings.DATABASE_URL.startswith("sqlite") else "MySQL / MariaDB"
        return {
            "connected": True,
            "db_type": db_type,
            "message": f"Successfully connected to {db_type} database engine.",
        }
    except Exception as exc:
        return {
            "connected": False,
            "db_type": "Unknown",
            "message": f"Database connection failed: {str(exc)}",
        }
