import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "WPScout by 1sLabs")
    APP_ENV: str = os.getenv("APP_ENV", "development")
    APP_HOST: str = os.getenv("APP_HOST", "0.0.0.0")
    APP_PORT: int = int(os.getenv("APP_PORT", "8005"))

    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'wpscout.db'}")

    JWT_SECRET_KEY: str = os.getenv(
        "JWT_SECRET_KEY", "1slabs-wpscout-jwt-secret-key-local-dev-9f8e7d6c5b4a3f2e1d0c"
    )
    WPSCOUT_VAULT_KEY: str = os.getenv("WPSCOUT_VAULT_KEY", "")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

    INITIAL_ADMIN_EMAIL: str = os.getenv("INITIAL_ADMIN_EMAIL", "admin@1slabs.my.id")
    INITIAL_ADMIN_USERNAME: str = os.getenv("INITIAL_ADMIN_USERNAME", "admin")
    INITIAL_ADMIN_PASSWORD: str = os.getenv("INITIAL_ADMIN_PASSWORD", "WPScout@1sLabs2026!")
    INITIAL_ADMIN_NAME: str = os.getenv("INITIAL_ADMIN_NAME", "Dzikri Rabbani (1sLabs Admin)")

    MAX_DOMAINS_PER_PROCESS: int = int(os.getenv("MAX_DOMAINS_PER_PROCESS", "100"))
    DEFAULT_REQUEST_TIMEOUT: int = int(os.getenv("DEFAULT_REQUEST_TIMEOUT", "12"))
    DEFAULT_REQUEST_DELAY_MS: int = int(os.getenv("DEFAULT_REQUEST_DELAY_MS", "400"))
    DEFAULT_RETRY_ATTEMPTS: int = int(os.getenv("DEFAULT_RETRY_ATTEMPTS", "2"))

    GOOGLE_CSE_API_KEY: str = os.getenv("GOOGLE_CSE_API_KEY", "")
    GOOGLE_CSE_CX: str = os.getenv("GOOGLE_CSE_CX", "")
    BING_SEARCH_API_KEY: str = os.getenv("BING_SEARCH_API_KEY", "")
    BRAVE_SEARCH_API_KEY: str = os.getenv("BRAVE_SEARCH_API_KEY", "")
    WPSCAN_API_TOKEN: str = os.getenv("WPSCAN_API_TOKEN", "")
    NVD_API_KEY: str = os.getenv("NVD_API_KEY", "")
    WPSCOUT_SANDBOX_URL: str = os.getenv("WPSCOUT_SANDBOX_URL", "https://wpscout.1slabs.my.id/sandbox")
    WPSCOUT_SANDBOX_HMAC_SECRET: str = os.getenv(
        "WPSCOUT_SANDBOX_HMAC_SECRET",
        os.getenv("WPSCOUT_VAULT_KEY", "1slabs-sandbox-default-hmac-secret-2026"),
    )


settings = Settings()

