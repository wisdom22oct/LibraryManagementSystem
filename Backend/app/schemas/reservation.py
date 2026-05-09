from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.reservation import ReservationStatus

class ReservationBase(BaseModel):
    book_id: int
    due_date: Optional[datetime] = None
    notes: Optional[str] = None

class ReservationCreate(ReservationBase):
    pass

class ReservationUpdate(BaseModel):
    status: Optional[ReservationStatus] = None
    return_date: Optional[datetime] = None
    notes: Optional[str] = None

class Reservation(ReservationBase):
    id: int
    user_id: int
    reservation_date: datetime
    status: ReservationStatus
    return_date: Optional[datetime] = None
    approved_by: Optional[int] = None

    class Config:
        from_attributes = True
