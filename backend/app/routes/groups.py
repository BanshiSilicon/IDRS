from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_permission
from app.database import get_db
from app.models import OrganizationalGroup, User
from app.schemas import GroupCreate, GroupResponse

router = APIRouter(prefix="/api/groups", tags=["Organizational Groups"])


@router.get("/", response_model=list[GroupResponse])
def list_groups(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(OrganizationalGroup).all()


@router.post("/", response_model=GroupResponse, status_code=201)
def create_group(
    data: GroupCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_all", "manage_employees")),
):
    if db.query(OrganizationalGroup).filter(OrganizationalGroup.name == data.name).first():
        raise HTTPException(status_code=400, detail="Group already exists")
    group = OrganizationalGroup(**data.model_dump())
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.delete("/{group_id}")
def delete_group(
    group_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("manage_all")),
):
    group = db.query(OrganizationalGroup).filter(OrganizationalGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    db.delete(group)
    db.commit()
    return {"message": "Group deleted"}
