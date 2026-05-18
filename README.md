# School Management System

A full-stack school management application with a PHP backend and React frontend.

## Backend (school-backend)

- PHP 8.1+ with custom MVC structure
- MySQL database
- JWT authentication
- RESTful API

### Setup

```bash
cd school-backend
composer install
mysql -u root -p < database/schema.sql
php -S localhost:8000 -t api
```

### API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/students` - List students
- `GET/POST/PUT/DELETE /api/students/{id}` - Student CRUD
- `GET/POST /api/courses` - Course management
- `GET/POST /api/attendance` - Attendance tracking
- `GET/POST /api/grades` - Grade management

## Frontend (school-frontend)

- React 19 with Vite
- TailwindCSS for styling
- React Router for navigation
- Axios for API calls

### Setup

```bash
cd school-frontend
npm install
npm run dev
```

## Features

- User authentication (Admin, Teacher, Student, Parent)
- Student management
- Course enrollment
- Attendance tracking
- Grade management
- Fee payments
- Responsive dashboard