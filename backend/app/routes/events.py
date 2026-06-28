from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_permission
from app.database import get_db
from app.models import Employee, Event, User
from app.schemas import EmployeeResponse, EventCreate, EventResponse, EventUpdate

router = APIRouter(prefix="/api/events", tags=["Events"])


def _event_to_response(event: Event) -> EventResponse:
    return EventResponse.model_validate(event)


@router.get("/", response_model=list[EventResponse])
def list_events(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    events = db.query(Event).offset(skip).limit(limit).all()
    return [_event_to_response(e) for e in events]


@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return _event_to_response(event)


@router.post("/", response_model=EventResponse, status_code=201)
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("write", "manage_all", "manage_employees")),
):
    event = Event(
        title=data.title,
        description=data.description,
        event_type=data.event_type,
        location=data.location,
        start_date=data.start_date,
        end_date=data.end_date,
        organizer=data.organizer,
        status=data.status,
    )
    if data.participant_ids:
        participants = db.query(Employee).filter(Employee.id.in_(data.participant_ids)).all()
        event.participants = participants

    db.add(event)
    db.commit()
    db.refresh(event)
    return _event_to_response(event)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    data: EventUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("write", "manage_all", "manage_employees")),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    update_data = data.model_dump(exclude_unset=True)
    participant_ids = update_data.pop("participant_ids", None)

    for field, value in update_data.items():
        setattr(event, field, value)

    if participant_ids is not None:
        participants = db.query(Employee).filter(Employee.id.in_(participant_ids)).all()
        event.participants = participants

    db.commit()
    db.refresh(event)
    return _event_to_response(event)


@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_permission("delete", "manage_all")),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    return {"message": "Event deleted"}
