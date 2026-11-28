import os
import sys
import traceback

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from dotenv import load_dotenv

env_file = os.path.join(CURRENT_DIR, ".env")
if os.path.exists(env_file):
    load_dotenv(env_file, override=True)

_wsgi_app = None
_db_initialized = False


def ensure_db_initialized():
    global _db_initialized
    if not _db_initialized:
        from app.database.session import engine, Base, SessionLocal, ensure_schema_migrations
        from app.database.seed import initialize_database_seed

        Base.metadata.create_all(bind=engine)
        ensure_schema_migrations()
        db = SessionLocal()
        try:
            initialize_database_seed(db)
        finally:
            db.close()
        _db_initialized = True


def get_wsgi_app():
    global _wsgi_app
    if _wsgi_app is None:
        ensure_db_initialized()
        from a2wsgi import ASGIMiddleware
        from app.main import app as fastapi_app

        _wsgi_app = ASGIMiddleware(fastapi_app)
    return _wsgi_app


def application(environ, start_response):
    log_path = os.path.join(CURRENT_DIR, "request.log")
    try:
        script_name = environ.get("SCRIPT_NAME", "")
        path_info = environ.get("PATH_INFO", "")

        # When mounted under /api via PassengerBaseURI, preserve /api/... prefix for FastAPI routers
        if script_name and not path_info.startswith(script_name):
            environ["PATH_INFO"] = script_name.rstrip("/") + "/" + path_info.lstrip("/")
            environ["SCRIPT_NAME"] = ""

        app_instance = get_wsgi_app()
        return app_instance(environ, start_response)
    except Exception:
        error_trace = traceback.format_exc()
        try:
            with open(log_path, "a", encoding="utf-8") as f:
                f.write(f"ERR: {error_trace}\n")
        except Exception:
            pass
        start_response("500 Internal Server Error", [("Content-Type", "text/plain; charset=utf-8")])
        return [f"WPScout WSGI Error:\n{error_trace}".encode("utf-8")]

