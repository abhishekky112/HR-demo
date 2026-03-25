# HR Management System

A full-stack HR Management System with Admin and User authentication, built with React.js, Node.js, Express.js, and MongoDB.

## Features

### Authentication
- JWT-based authentication
- Role-based access control (Admin & User)
- Secure password hashing with bcrypt
- Protected routes

### Admin Dashboard
- Dashboard with statistics overview
- Employee management (CRUD operations)
- Attendance tracking
- Payroll management
- Performance reviews
- Recruitment management
- Settings page

### User Dashboard
- Personal profile management
- View attendance records
- View payroll information
- View performance reviews

## Tech Stack

### Frontend
- React.js 18
- Vite
- Tailwind CSS
- React Router v6
- Axios
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Project Structure

```
hr-system/
├── hr-system-backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── attendanceController.js
│   │   ├── payrollController.js
│   │   ├── performanceController.js
│   │   └── recruitmentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Attendance.js
│   │   ├── Payroll.js
│   │   ├── Performance.js
│   │   └── Recruitment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── payrollRoutes.js
│   │   ├── performanceRoutes.js
│   │   └── recruitmentRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── hr-system-frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Layout/
    │   │   │   ├── AdminLayout.jsx
    │   │   │   ├── UserLayout.jsx
    │   │   │   ├── Sidebar.jsx
    │   │   │   └── Navbar.jsx
    │   │   └── UI/
    │   │       ├── Button.jsx
    │   │       ├── Card.jsx
    │   │       ├── Input.jsx
    │   │       ├── Modal.jsx
    │   │       └── Spinner.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Signup.jsx
    │   │   ├── admin/
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Employees.jsx
    │   │   │   ├── Attendance.jsx
    │   │   │   ├── Payroll.jsx
    │   │   │   ├── Performance.jsx
    │   │   │   ├── Recruitment.jsx
    │   │   │   └── Settings.jsx
    │   │   └── user/
    │   │       ├── Dashboard.jsx
    │   │       ├── Profile.jsx
    │   │       ├── MyAttendance.jsx
    │   │       ├── MyPayroll.jsx
    │   │       └── MyPerformance.jsx
    │   ├── routes/
    │   │   ├── PrivateRoutes.jsx
    │   │   └── AppRoutes.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── index.html
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)

### Backend Setup

1. Navigate to backend directory:
```
bash
cd hr-system-backend
```

2. Install dependencies:
```
bash
npm install
```

3. Configure environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hr-system
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
```

4. Start the backend server:
```
bash
# Development
npm run dev

# Production
npm start
```

The backend will run on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
```
bash
cd hr-system-frontend
```

2. Install dependencies:
```
bash
npm install
```

3. Configure environment variables in `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```
bash
npm run dev
```

The frontend will run on http://localhost:5173

### MongoDB Setup

#### Option 1: Local MongoDB
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. The database will be created automatically when the app connects

#### Option 2: MongoDB Atlas
1. Create a free account at https://www.mongodb.com/atlas
2. Create a cluster and get the connection string
3. Update the `MONGODB_URI` in your `.env` file

## Default Admin Credentials

After starting the application, you can create an admin user through the signup page. The first user you create will be able to access the admin dashboard.

## API Endpoints

### Authentication
- POST `/api/auth/signup` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Users
- GET `/api/users` - Get all users (Admin)
- GET `/api/users/stats` - Get user statistics (Admin)
- GET `/api/users/:id` - Get user by ID
- PUT `/api/users/:id` - Update user
- DELETE `/api/users/:id` - Delete user (Admin)

### Attendance
- GET `/api/attendance` - Get all attendance (Admin)
- GET `/api/attendance/my` - Get my attendance
- POST `/api/attendance` - Mark attendance
- PUT `/api/attendance/:id` - Update attendance
- DELETE `/api/attendance/:id` - Delete attendance

### Payroll
- GET `/api/payroll` - Get all payroll (Admin)
- GET `/api/payroll/my` - Get my payroll
- POST `/api/payroll` - Create payroll record
- PUT `/api/payroll/:id` - Update payroll
- DELETE `/api/payroll/:id` - Delete payroll

### Performance
- GET `/api/performance` - Get all performance reviews (Admin)
- GET `/api/performance/my` - Get my performance reviews
- POST `/api/performance` - Create performance review
- PUT `/api/performance/:id` - Update performance review
- DELETE `/api/performance/:id` - Delete performance review

### Recruitment
- GET `/api/recruitment` - Get all job positions
- POST `/api/recruitment` - Create job position
- PUT `/api/recruitment/:id` - Update job position
- DELETE `/api/recruitment/:id` - Delete job position

## License

MIT License
