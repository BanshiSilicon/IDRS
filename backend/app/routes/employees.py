from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth import can_edit_employee, get_current_user, require_permission
from app.database import get_db
from app.models import Employee, OrganizationalGroup, User
from app.schemas import (
    EmployeeCreate, EmployeeResponse, EmployeeUpdate,
    GroupCheckResult, SearchResult,
)

router = APIRouter(prefix="/api/employees", tags=["Employees"])


def _employee_to_response(employee: Employee) -> EmployeeResponse:
    return EmployeeResponse.model_validate(employee)


@router.get("/", response_model=list[EmployeeResponse])
def list_employees(
    skip: int = 0,
    limit: int = 100,
    department: str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Employee)
    if department:
        query = query.filter(Employee.department == department)
    employees = query.offset(skip).limit(limit).all()
    return [_employee_to_response(e) for e in employees]


@router.get("/search", response_model=SearchResult)
def search_employee(
    q: str = Query(..., min_length=1, description="Name or Employee ID"),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    employee = (
        db.query(Employee)
        .filter(
            (Employee.employee_id == q) | (Employee.name.ilike(f"%{q}%"))
        )
        .first()
    )
    if employee:
        return SearchResult(
            status="Data Present",
            message=f"Record found for '{q}'",
            data=_employee_to_response(employee),
        )
    return SearchResult(
        status="Data Not Found",
        message=f"No record found matching '{q}'",
        data=None,
    )


@router.get("/check-group", response_model=GroupCheckResult)
def check_group_membership(
    employee_id: str = Query(...),
    group_name: str = Query(..., description="e.g. Hindi Cell"),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    employee = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    if not employee:
        return GroupCheckResult(
            employee_id=employee_id,
            employee_name="N/A",
            group_name=group_name,
            belongs_to_group=False,
            status="Data Not Found",
        )

    belongs = any(g.name.lower() == group_name.lower() for g in employee.groups)
    return GroupCheckResult(
        employee_id=employee.employee_id,
        employee_name=employee.name,
        group_name=group_name,
        belongs_to_group=belongs,
        status="Data Present" if belongs else "Not a Member",
    )


@router.get("/{employee_pk}", response_model=EmployeeResponse)
def get_employee(
    employee_pk: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    employee = db.query(Employee).filter(Employee.id == employee_pk).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return _employee_to_response(employee)


@router.post("/", response_model=EmployeeResponse, status_code=201)
def create_employee(
    data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("write", "manage_employees", "manage_all")),
):
    if db.query(Employee).filter(Employee.employee_id == data.employee_id).first():
        raise HTTPException(status_code=400, detail="Employee ID already exists")

    employee = Employee(
        employee_id=data.employee_id,
        name=data.name,
        department=data.department,
        email=data.email,
        phone=data.phone,
        address=data.address,
        role_position=data.role_position,
        date_of_joining=data.date_of_joining,
        custom_attributes=data.custom_attributes,
    )
    if data.group_ids:
        groups = db.query(OrganizationalGroup).filter(OrganizationalGroup.id.in_(data.group_ids)).all()
        employee.groups = groups

    db.add(employee)
    db.commit()
    db.refresh(employee)
    return _employee_to_response(employee)


@router.put("/{employee_pk}", response_model=EmployeeResponse)
def update_employee(
    employee_pk: int,
    data: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("write", "manage_employees", "manage_dept", "manage_all")),
):
    employee = db.query(Employee).filter(Employee.id == employee_pk).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    if not can_edit_employee(current_user, employee.department):
        raise HTTPException(status_code=403, detail="Cannot edit employees outside your department")

    update_data = data.model_dump(exclude_unset=True)
    group_ids = update_data.pop("group_ids", None)

    for field, value in update_data.items():
        setattr(employee, field, value)

    if group_ids is not None:
        groups = db.query(OrganizationalGroup).filter(OrganizationalGroup.id.in_(group_ids)).all()
        employee.groups = groups

    db.commit()
    db.refresh(employee)
    return _employee_to_response(employee)


@router.delete("/{employee_pk}")
def delete_employee(
    employee_pk: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("delete", "manage_employees", "manage_all")),
):
    employee = db.query(Employee).filter(Employee.id == employee_pk).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    if not can_edit_employee(current_user, employee.department):
        raise HTTPException(status_code=403, detail="Cannot delete employees outside your department")

    db.delete(employee)
    db.commit()
    return {"message": "Employee deleted successfully"}
