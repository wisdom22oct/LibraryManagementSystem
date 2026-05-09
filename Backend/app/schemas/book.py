from pydantic import BaseModel
from typing import Optional

class BookBase(BaseModel):
    name: str
    author: Optional[str] = None
    category: Optional[str] = None
    condition: str = "Good"
    quantity: int = 1
    isbn: Optional[str] = None
    description: Optional[str] = None
    is_ebook: bool = False

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    name: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    condition: Optional[str] = None
    quantity: Optional[int] = None
    isbn: Optional[str] = None
    description: Optional[str] = None
    is_ebook: Optional[bool] = None

class Book(BookBase):
    id: int
    available_quantity: int

    class Config:
        from_attributes = True
