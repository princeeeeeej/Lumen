from secrets import token_urlsafe
from pydantic import Field
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "Rag Assistant Api"
    secret_key: str = Field(default_factory=lambda: token_urlsafe(32), min_length=32)
    groq_api_key: str = ""
    database_url: str = "sqlite+aiosqlite:///./data/app.db"
    hf_token: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
