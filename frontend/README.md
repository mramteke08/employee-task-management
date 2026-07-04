# Employee Task Management System

## Project Description

Employee Task Management System is a full-stack web application for managing employees, assigning tasks, tracking task status, and viewing team progress from a dashboard. The project includes authentication, employee CRUD, task CRUD, and dashboard analytics.

## Features

- Admin register and login
- Dashboard with employee and task statistics
- Employee create, read, update, and delete
- Task create, read, update, and delete
- Assign tasks to employees
- Task priority and status management
- Task filtering by status
- Responsive frontend UI
- Toast notifications, confirmation dialogs, charts, loaders, and animated UI

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Routing: React Router DOM
- API Calls: Axios
- UI Libraries: Lucide React, React Icons, Framer Motion, React Hot Toast, SweetAlert2
- Forms and UI Helpers: React Select, React Datepicker, React Loading Skeleton, React Spinners
- Charts and Counters: Recharts, React CountUp
- Backend: Node.js
- Database: MySQL
- Authentication:  JSON Web Token

## Installation Steps

1. Clone or open the project folder.

2. Install backend dependencies:

```bash
cd backend
npm install
```

3. Install frontend dependencies:

```bash
cd frontend
npm install
```

4. Create the MySQL database:

```sql
CREATE DATABASE employee_task_management;
```

5. Configure database credentials in `backend/config/db.js`.

6. Start the backend server:

```bash
cd backend
node server.js
```

7. Start the frontend development server:

```bash
cd frontend
npm run dev
```

8. Open the frontend in the browser:

```text
http://localhost:5173
```

## Environment Variables

This project currently uses direct configuration in `backend/config/db.js`.

Recommended backend environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=employee_task_management
JWT_SECRET=mysecretkey
```

Recommended frontend environment variable:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Current API base URL is configured in:

```text
frontend/src/services/api.js
```
