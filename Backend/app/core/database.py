from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

if "sqlite" in settings.DATABASE_URL.Lower():
    engine = create_engine(
        settings.Database_url,
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(
        settings.Database_url,
        echo=True
    )
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
