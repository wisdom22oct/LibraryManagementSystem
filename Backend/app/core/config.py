import os
import urllib.parse
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

class Settings:

    def _init_(self):
        #SQL Server LocalDB connection
        self.SQL_SERVER: str = os.getenv("SQL SERVER", "(localdb)\\MSSQLLocalDB")
        self.SQL_DATABASE: str = os.getenv("SQL_DATABASE", "LibraryDB")
        self.USE_WINDOWS_AUTH: bool = os.getenv("USE WINDOWS AUTH", "true").lower() == "true"

        self.SECRET_KEY: str = os.getenv(
            "SECRET_KEY", "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
        )
        self.ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
        self.ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE MINUTES", "30"))

        #SQLite fallback
        self._sqlite_url: Optional[str] = os.getenv("DATABASE_URL", None)

    @property
    def DATABASE_URL(self) -> str:

        if self._sqlite_url and not self.USE_WINDOWS_AUTH:
            return self._sqlite_url
        
        if self.USE_WINDOWS_AUTH:
            params = urllib.parse.quote_plus(
                f"DRIVER={{ODBC Driver 17 for SQL Server}};"
                f"SERVER={self.SQL_SERVER};"
                f"DATABASE={self.SQL_DATABASE};"
                f"Trusted_Connection=yes;"
            )
            return f"mssql+pyodbc:///?odbc_connect={params}"
        else:
            return  "sqlite:///./library.db"
        
settings = Settings()
