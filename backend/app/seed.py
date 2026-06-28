from datetime import date

from sqlalchemy.orm import Session

from app.auth import get_password_hash
from app.database import SessionLocal, engine, Base
from app.models import (
    User, UserRole, Employee, OrganizationalGroup,
    Event, TrainingRecord, PerformanceRecord,
)


def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        if db.query(User).first():
            return

        users = [
            User(username="admin", email="admin@idrs.org", hashed_password=get_password_hash("admin123"),
                 full_name="System Administrator", role=UserRole.ADMIN),
            User(username="hr_manager", email="hr@idrs.org", hashed_password=get_password_hash("hr123"),
                 full_name="HR Manager", role=UserRole.HR, department="Human Resources"),
            User(username="dept_head", email="dept@idrs.org", hashed_password=get_password_hash("dept123"),
                 full_name="Department Head", role=UserRole.DEPARTMENT_HEAD, department="Administration"),
            User(username="user", email="user@idrs.org", hashed_password=get_password_hash("user123"),
                 full_name="Regular User", role=UserRole.REGULAR_USER),
        ]
        db.add_all(users)

        groups = [
            OrganizationalGroup(name="Hindi Cell", description="Hindi language and content unit", category="Language Cell"),
            OrganizationalGroup(name="English Cell", description="English language and content unit", category="Language Cell"),
            OrganizationalGroup(name="IT Division", description="Information Technology unit", category="Technical"),
            OrganizationalGroup(name="Research Wing", description="Research and development", category="Academic"),
        ]
        db.add_all(groups)
        db.flush()

        employees = [
            Employee(employee_id="EMP001", name="Rajesh Kumar", department="Administration",
                     email="rajesh@idrs.org", phone="+91-9876543210", role_position="Senior Officer",
                     date_of_joining=date(2018, 3, 15), custom_attributes='{"language": "Hindi", "grade": "A"}'),
            Employee(employee_id="EMP002", name="Priya Sharma", department="Human Resources",
                     email="priya@idrs.org", phone="+91-9876543211", role_position="HR Executive",
                     date_of_joining=date(2020, 7, 1)),
            Employee(employee_id="EMP003", name="Amit Patel", department="IT",
                     email="amit@idrs.org", phone="+91-9876543212", role_position="Software Engineer",
                     date_of_joining=date(2019, 11, 20)),
            Employee(employee_id="EMP004", name="Sunita Devi", department="Research",
                     email="sunita@idrs.org", phone="+91-9876543213", role_position="Research Associate",
                     date_of_joining=date(2021, 1, 10)),
            Employee(employee_id="EMP005", name="Vikram Singh", department="Administration",
                     email="vikram@idrs.org", phone="+91-9876543214", role_position="Clerk",
                     date_of_joining=date(2022, 6, 5)),
        ]
        db.add_all(employees)
        db.flush()

        employees[0].groups = [groups[0], groups[2]]
        employees[1].groups = [groups[1]]
        employees[2].groups = [groups[2]]
        employees[3].groups = [groups[3], groups[0]]
        employees[4].groups = [groups[0]]

        trainings = [
            TrainingRecord(employee_id=employees[0].id, program_name="Leadership Development",
                          provider="National Institute", start_date=date(2024, 1, 10),
                          end_date=date(2024, 3, 10), status="completed"),
            TrainingRecord(employee_id=employees[2].id, program_name="Cloud Computing Certification",
                          provider="Tech Academy", start_date=date(2024, 6, 1),
                          end_date=date(2024, 8, 1), status="completed"),
        ]
        db.add_all(trainings)

        performances = [
            PerformanceRecord(employee_id=employees[0].id, review_period="FY 2024-25",
                             rating=4.5, score=90.0, comments="Excellent performance",
                             reviewed_by="HR Manager", review_date=date(2025, 3, 31)),
            PerformanceRecord(employee_id=employees[2].id, review_period="FY 2024-25",
                             rating=4.0, score=82.0, comments="Good technical skills",
                             reviewed_by="HR Manager", review_date=date(2025, 3, 31)),
        ]
        db.add_all(performances)

        event = Event(
            title="Annual Institutional Meet 2025",
            description="Yearly gathering of all departments",
            event_type="Conference",
            location="Main Auditorium",
            organizer="Administration",
            status="scheduled",
        )
        event.participants = [employees[0], employees[1], employees[2]]
        db.add(event)

        db.commit()
        print("Database seeded successfully!")
    finally:
        db.close()
