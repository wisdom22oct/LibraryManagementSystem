from sqlalchemy import Column, Integer, String, Boolean
from app.core.database import Base

class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    author = Column(String)
    category = Column(String, index=True)
    condition = Column(String, default="Good")
    quantity = Column(Integer, default=1)
    available_quantity = Column(Integer, default=1)
    isbn = Column(String, unique=True, index=True)
    description = Column(String)
    is_ebook = Column(Boolean, default=False)