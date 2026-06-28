from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_permission
from app.database import get_db
from app.models import TrainingRecord, User
from app.schemas import TrainingCreate, TrainingResponse

router = APIRouter(prefix="/api/training", tags=["Training"])


@router.get("/", response_model=list[TrainingResponse])
def list_training(
    employee_id: int | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(TrainingRecord)
    if employee_id:
        query = query.filter(TrainingRecord.employee_id == employee_id)
    return query.all()


@router.post("/", response_model=TrainingResponse, status_code=201)
def create_training(
    data: TrainingCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_training", "manage_employees", "manage_all")),
):
    record = TrainingRecord(**data.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}")
def delete_training(
    record_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_training", "manage_all")),
):
    record = db.query(TrainingRecord).filter(TrainingRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Training record deleted"}
