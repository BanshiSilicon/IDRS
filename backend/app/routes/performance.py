from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_permission
from app.database import get_db
from app.models import PerformanceRecord, User
from app.schemas import PerformanceCreate, PerformanceResponse

router = APIRouter(prefix="/api/performance", tags=["Performance"])


@router.get("/", response_model=list[PerformanceResponse])
def list_performance(
    employee_id: int | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(PerformanceRecord)
    if employee_id:
        query = query.filter(PerformanceRecord.employee_id == employee_id)
    return query.all()


@router.post("/", response_model=PerformanceResponse, status_code=201)
def create_performance(
    data: PerformanceCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_performance", "manage_employees", "manage_all")),
):
    record = PerformanceRecord(**data.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}")
def delete_performance(
    record_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_performance", "manage_all")),
):
    record = db.query(PerformanceRecord).filter(PerformanceRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Performance record deleted"}
