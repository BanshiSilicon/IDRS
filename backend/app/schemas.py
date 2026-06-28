from datetime import datetime, date
from typing import Optional

from pydantic import BaseModel, EmailStr, Field

from app.models import UserRole


# Auth
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None


class UserLogin(BaseModel):
    username: str
    password: str


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.REGULAR_USER
    department: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: UserRole
    department: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


# Organizational Groups
class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None


class GroupResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None

    class Config:
        from_attributes = True


# Employees
class EmployeeCreate(BaseModel):
    employee_id: str
    name: str
    department: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    role_position: Optional[str] = None
    date_of_joining: Optional[date] = None
    custom_attributes: Optional[str] = None
    group_ids: list[int] = []


class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    role_position: Optional[str] = None
    date_of_joining: Optional[date] = None
    custom_attributes: Optional[str] = None
    is_active: Optional[bool] = None
    group_ids: Optional[list[int]] = None


class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    name: str
    department: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    role_position: Optional[str] = None
    date_of_joining: Optional[date] = None
    custom_attributes: Optional[str] = None
    is_active: bool
    groups: list[GroupResponse] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SearchResult(BaseModel):
    status: str
    message: str
    data: Optional[EmployeeResponse] = None


class GroupCheckResult(BaseModel):
    employee_id: str
    employee_name: str
    group_name: str
    belongs_to_group: bool
    status: str


# Performance
class PerformanceCreate(BaseModel):
    employee_id: int
    review_period: str
    rating: Optional[float] = None
    score: Optional[float] = None
    comments: Optional[str] = None
    reviewed_by: Optional[str] = None
    review_date: Optional[date] = None


class PerformanceResponse(BaseModel):
    id: int
    employee_id: int
    review_period: str
    rating: Optional[float] = None
    score: Optional[float] = None
    comments: Optional[str] = None
    reviewed_by: Optional[str] = None
    review_date: Optional[date] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Training
class TrainingCreate(BaseModel):
    employee_id: int
    program_name: str
    provider: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: str = "completed"
    certificate_number: Optional[str] = None
    notes: Optional[str] = None


class TrainingResponse(BaseModel):
    id: int
    employee_id: int
    program_name: str
    provider: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: str
    certificate_number: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Documents
class DocumentResponse(BaseModel):
    id: int
    employee_id: int
    title: str
    file_name: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    description: Optional[str] = None
    uploaded_by: Optional[str] = None
    uploaded_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Events
class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    event_type: Optional[str] = None
    location: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    organizer: Optional[str] = None
    status: str = "scheduled"
    participant_ids: list[int] = []


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_type: Optional[str] = None
    location: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    organizer: Optional[str] = None
    status: Optional[str] = None
    participant_ids: Optional[list[int]] = None


class EventResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    event_type: Optional[str] = None
    location: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    organizer: Optional[str] = None
    status: str
    participants: list[EmployeeResponse] = []
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_employees: int
    active_employees: int
    total_events: int
    total_groups: int
    recent_trainings: int
