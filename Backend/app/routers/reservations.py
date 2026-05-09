from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.auth import get_current_user, get_staff_or_admin
from app.models.user import User
from app.models.book import Book
from app.models.reservation import Reservation, ReservationStatus
from app.schemas.reservation import (
    Reservation as ReservationSchema,
    ReservationCreate,
    ReservationUpdate
)

router = APIRouter(prefix="/reservations", tags=["Reservations"])


@router.post("/", response_model=ReservationSchema)
def create_reservation(
    reservation_data: ReservationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    book = db.query(Book).filter(Book.id == reservation_data.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    if book.available_quantity <= 0:
        raise HTTPException(status_code=400, detail="Book not available")

    if not reservation_data.due_date:
        reservation_data.due_date = datetime.utcnow() + timedelta(days=14)

    new_reservation = Reservation(
        user_id=current_user.id,
        **reservation_data.dict()
    )

    db.add(new_reservation)
    db.commit()
    db.refresh(new_reservation)

    return new_reservation


@router.get("/", response_model=List[ReservationSchema])
def get_reservations(
    skip: int = 0,
    limit: int = 100,
    status: ReservationStatus = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Reservation)

    if current_user.role.value == "student":
        query = query.filter(Reservation.user_id == current_user.id)

    if status:
        query = query.filter(Reservation.status == status)

    reservations = query.offset(skip).limit(limit).all()
    return reservations


@router.get("/{reservation_id}", response_model=ReservationSchema)
def get_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if current_user.role.value == "student" and reservation.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    return reservation


@router.put("/{reservation_id}/approve", response_model=ReservationSchema)
def approve_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_or_admin)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if reservation.status != ReservationStatus.PENDING:
        raise HTTPException(status_code=400, detail="Can only approve pending reservations")

    book = db.query(Book).filter(Book.id == reservation.book_id).first()
    if book.available_quantity <= 0:
        raise HTTPException(status_code=400, detail="Book no longer available")

    reservation.status = ReservationStatus.APPROVED
    reservation.approved_by = current_user.id
    book.available_quantity -= 1

    db.commit()
    db.refresh(reservation)

    return reservation


@router.put("/{reservation_id}/reject", response_model=ReservationSchema)
def reject_reservation(
    reservation_id: int,
    notes: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_or_admin)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    reservation.status = ReservationStatus.REJECTED
    if notes:
        reservation.notes = notes

    db.commit()
    db.refresh(reservation)

    return reservation


@router.put("/{reservation_id}/borrow", response_model=ReservationSchema)
def mark_as_borrowed(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_or_admin)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if reservation.status != ReservationStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Can only mark approved reservations as borrowed")

    reservation.status = ReservationStatus.BORROWED

    db.commit()
    db.refresh(reservation)

    return reservation


@router.put("/{reservation_id}/return", response_model=ReservationSchema)
def return_book(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_staff_or_admin)
):
    reservation = db.query(Reservation).filter(Reservation.id == reservation_id).first()
    if not reservation:
        raise HTTPException(status_code=404, detail="Reservation not found")

    if reservation.status not in [ReservationStatus.BORROWED, ReservationStatus.OVERDUE]:
        raise HTTPException(status_code=400, detail="Can only return borrowed books")

    reservation.status = ReservationStatus.RETURNED
    reservation.return_date = datetime.utcnow()

    book = db.query(Book).filter(Book.id == reservation.book_id).first()
    book.available_quantity += 1

    db.commit()
    db.refresh(reservation)

    return reservation


@router.get("/user/history", response_model=List[ReservationSchema])
def get_user_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reservations = db.query(Reservation).filter(
        Reservation.user_id == current_user.id
    ).all()

    return reservations