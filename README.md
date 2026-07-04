# Employee Task Management System

## Project Overview

Employee Task Management System is a full-stack web application for managing employees, assigning tasks, tracking task progress, and viewing dashboard statistics. It includes authentication, employee management, task management, reports, and dashboard analytics.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Routing: React Router DOM
- API Calls: Axios
- UI Libraries: Lucide React, React Icons, Framer Motion, React Hot Toast, SweetAlert2
- Charts: Recharts, React CountUp
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: bcrypt, JSON Web Token

## Features

- Admin register and login
- Dashboard with employee and task statistics
- Add, view, update, and delete employees
- Add, view, update, and delete tasks
- Assign tasks to employees
- Manage task priority, status, start date, and due date
- View reports using tasks and employees data
- Responsive frontend UI
- Toast notifications and confirmation dialogs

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

8. Open the app in the browser:

```text
http://localhost:5173
```

## Environment Variables

The project currently uses direct configuration in `backend/config/db.js` and `frontend/src/services/api.js`.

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

## Folder Structure

```text
employee-task-management/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── employeeController.js
│   │   └── taskController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── employeeRoutes.js
│   │   └── taskRoutes.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── ARCHITECTURE.md
└── README.md
```
