from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Employee, Event, OrganizationalGroup, TrainingRecord, User
from app.schemas import DashboardStats

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    total = db.query(Employee).count()
    active = db.query(Employee).filter(Employee.is_active == True).count()
    events = db.query(Event).count()
    groups = db.query(OrganizationalGroup).count()
    trainings = db.query(TrainingRecord).count()
    return DashboardStats(
        total_employees=total,
        active_employees=active,
        total_events=events,
        total_groups=groups,
        recent_trainings=trainings,
    )
