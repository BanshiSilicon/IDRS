# Institutional Digital Records System (IDRS)

A secure, user-friendly, and scalable digital platform for organizations to store, manage, and update important information about employees, key persons, and related events.

## Features

### Data Management (CRUD)
- Store detailed employee/person records: Name, ID, Department, Contact, Role, Date of Joining, Performance, Training, Documents, Custom Attributes
- Create, update, and delete records with role-based permissions

### Search & Retrieval
- Search by **Name** or **Employee ID**
- Instant display of all available details
- Clear status indicators: **"Data Present"** or **"Data Not Found"**

### Specialized Checks
- Verify group/cell membership (e.g., Hindi Cell)
- Support for organizational units and categories

### Event & Activity Tracking
- Record and manage organizational events
- Link events to individual participants

### Additional Capabilities
- Employee performance tracking and reviews
- Training & development program management
- Digital document/file management with upload/download

### Security & Access Control
- **Role-Based Access Control (RBAC)** with four roles:
  - **Admin** — Full system access
  - **HR** — Manage employees, training, performance
  - **Department Head** — Manage own department records
  - **Regular User** — Read-only access
- JWT-based authentication
- Protected API endpoints

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Backend  | Python, FastAPI, SQLAlchemy |
| Database | SQLite (upgradeable to PostgreSQL) |
| Frontend | React, Vite, Axios      |
| Auth     | JWT + bcrypt            |

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Start the Backend

```bash
cd institutional-records-system/backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://127.0.0.1:8000/docs

### 2. Start the Frontend

```bash
cd institutional-records-system/frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Demo Login Credentials

| Role            | Username     | Password  |
|-----------------|-------------|-----------|
| Admin           | admin       | admin123  |
| HR Manager      | hr_manager  | hr123     |
| Department Head | dept_head   | dept123   |
| Regular User    | user        | user123   |

## Project Structure

```
institutional-records-system/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application entry
│   │   ├── models.py        # Database models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── auth.py          # Authentication & RBAC
│   │   ├── seed.py          # Sample data seeder
│   │   └── routes/          # API route modules
│   ├── requirements.txt
│   └── uploads/             # Document storage
└── frontend/
    ├── src/
    │   ├── pages/           # Application pages
    │   ├── components/      # Shared components
    │   ├── context/         # Auth context
    │   └── api/             # API client
    └── package.json
```

## API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/auth/login                 | User login               |
| GET    | /api/employees/search?q=        | Search by name/ID        |
| GET    | /api/employees/check-group      | Group membership check   |
| CRUD   | /api/employees/                 | Employee management      |
| CRUD   | /api/events/                    | Event management         |
| CRUD   | /api/training/                  | Training records         |
| CRUD   | /api/performance/               | Performance records      |
| CRUD   | /api/documents/                 | Document management      |
| CRUD   | /api/groups/                    | Organizational groups    |

## Scalability Notes

- SQLite can be replaced with PostgreSQL by changing `database_url` in config
- File uploads stored in `backend/uploads/` — can migrate to cloud storage (S3, etc.)
- Frontend is a SPA that can be deployed to any static host
- API is stateless and horizontally scalable behind a load balancer

## License

Built for institutional use. Modify and extend as needed for your organization.
