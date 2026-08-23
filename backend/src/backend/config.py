from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "Rag Assistant Api"
    secret_key: str = "changeme"
    groq_api_key: str = ""
    database_url: str = "sqlite+aiosqlite:///./data/app.db"
    hf_token: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
