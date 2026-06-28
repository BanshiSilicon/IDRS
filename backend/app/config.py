from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Institutional Digital Records System"
    secret_key: str = "idrs-secret-key-change-in-production-2026"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 480
    database_url: str = "sqlite:///./idrs.db"
    upload_dir: str = "uploads"

    class Config:
        env_file = ".env"


settings = Settings()
