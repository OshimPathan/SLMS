# SmartLib — Smart Library Management System

<div align="center">
  <img src="frontend/public/favicon.svg" width="80" height="80" alt="SmartLib Logo" />
  <h3>SmartLib</h3>
  <p>A complete, production-ready Smart Library Management System</p>
</div>

---

## Overview

SmartLib is a full-stack Smart Library Management System with:
- **Role-based access control** (Admin, Staff/Teacher, Student)
- **Real-time notifications** for issues, returns, overdue, fines
- **QR code generation** for every book
- **Advanced analytics** with charts and reports
- **Fine calculation** with configurable rules
- **Book reservation** system with waitlist
- **Dark mode** modern UI with glassmorphism design

---

## Tech Stack

| Layer      | Technology                              |
|------------|----------------------------------------|
| Frontend   | React 18 + Vite + TailwindCSS + Framer Motion |
| Backend    | Node.js + Express.js                   |
| Database   | PostgreSQL                              |
| Auth       | JWT + bcrypt                            |
| Charts     | Recharts                                |
| QR Codes   | qrcode (backend), qrcode.react (frontend) |
| Icons      | lucide-react                            |

---

## Architecture

```
SLMS/
├── backend/                    # Express.js API Server
│   ├── src/
│   │   ├── index.js            # Server entry point
│   │   ├── app.js              # Express setup & middleware
│   │   ├── db.js               # PostgreSQL connection pool
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT authentication middleware
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── adminController.js
│   │   │   ├── staffController.js
│   │   │   └── studentController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── staffRoutes.js
│   │   │   ├── studentRoutes.js
│   │   │   └── bookRoutes.js
│   │   └── seed.js             # Database seeder
│   ├── schema.sql              # Complete database schema
│   ├── package.json
│   └── .env
│
└── frontend/                   # React + Vite SPA
    ├── src/
    │   ├── App.jsx             # Root with React Router
    │   ├── main.jsx            # Entry point
    │   ├── index.css           # Global styles + Tailwind
    │   ├── context/
    │   │   └── AuthContext.jsx # Auth state management
    │   ├── lib/
    │   │   └── api.js          # Axios API client (all endpoints)
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx  # Sidebar + main layout
    │   ├── components/
    │   │   └── ui/             # Reusable UI components
    │   │       ├── SmartLibLogo.jsx
    │   │       ├── StatCard.jsx
    │   │       ├── Modal.jsx
    │   │       ├── BookCard.jsx
    │   │       ├── SearchBar.jsx
    │   │       ├── Pagination.jsx
    │   │       └── LoadingSpinner.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── NotFound.jsx
    │       └── dashboard/
    │           ├── admin/      # 10 admin pages
    │           ├── staff/      # 6 staff pages
    │           ├── student/    # 6 student pages
    │           └── shared/     # 1 shared page (Profile)
    ├── package.json
    └── vite.config.js
```

---

## Database Schema

### Tables
| Table              | Purpose                              |
|--------------------|--------------------------------------|
| `users`            | All users (admin, staff, student)    |
| `roles`            | Role definitions                     |
| `books`            | Book catalog with QR codes           |
| `categories`       | Book categories                      |
| `issues`           | Book borrowing records               |
| `returns`          | Return transaction records           |
| `fines`            | Fine records with status tracking    |
| `reservations`     | Book reservation & waitlist          |
| `notifications`    | In-app notification system           |
| `activity_logs`    | Full audit trail                     |
| `library_settings` | Configurable system settings         |
| `book_reviews`     | User reviews and ratings             |

---

## API Endpoints

### Authentication `/api/auth`
| Method | Endpoint           | Description          | Auth |
|--------|--------------------|----------------------|------|
| POST   | `/login`           | Login & get JWT      | No   |
| POST   | `/register`        | Register new user    | No   |
| GET    | `/me`              | Get current user     | Yes  |
| PUT    | `/profile`         | Update profile       | Yes  |
| PUT    | `/change-password` | Change password      | Yes  |

### Admin `/api/admin`
| Method | Endpoint               | Description            |
|--------|------------------------|------------------------|
| GET    | `/dashboard`           | Dashboard analytics    |
| CRUD   | `/books`, `/books/:id` | Book management        |
| CRUD   | `/categories`          | Category management    |
| CRUD   | `/users`               | User management        |
| GET    | `/issues`              | All issue records      |
| GET    | `/fines`               | All fines              |
| PUT    | `/fines/:id/waive`     | Waive a fine           |
| CRUD   | `/settings`            | Library settings       |
| GET    | `/reports`             | Analytics reports      |
| CRUD   | `/notifications`       | Notification center    |
| GET    | `/activity-logs`       | Audit logs             |

### Staff `/api/staff`
| Method | Endpoint              | Description         |
|--------|-----------------------|---------------------|
| POST   | `/issue`              | Issue a book        |
| POST   | `/return`             | Process return      |
| POST   | `/renew`              | Renew a book        |
| GET    | `/issues`             | Active issues       |
| POST   | `/collect-fine`       | Collect fine payment|
| GET    | `/student/:id/history`| Student history     |
| GET    | `/search-users`       | Search borrowers    |
| POST   | `/mark-overdue`       | Sync overdue status |

### Student `/api/student`
| Method | Endpoint                     | Description           |
|--------|------------------------------|-----------------------|
| GET    | `/dashboard`                 | Student dashboard     |
| GET    | `/history`                   | Borrow history        |
| GET    | `/fines`                     | My fines              |
| GET    | `/notifications`             | Notifications         |
| PUT    | `/notifications/:id/read`    | Mark as read          |
| POST   | `/reserve`                   | Reserve a book        |
| DELETE | `/reserve/:id`               | Cancel reservation    |

---

## User Roles & Permissions

| Feature                  | Admin | Staff | Student |
|--------------------------|-------|-------|---------|
| Dashboard                | ✅    | ✅    | ✅      |
| Add/Edit/Delete Books    | ✅    | ✗     | ✗       |
| Browse Books             | ✅    | ✅    | ✅      |
| Issue Books              | ✅    | ✅    | ✗       |
| Return Books             | ✅    | ✅    | ✗       |
| Renew Books              | ✅    | ✅    | ✗       |
| Reserve Books            | ✗     | ✗     | ✅      |
| Collect Fines            | ✅    | ✅    | ✗       |
| Waive Fines (Admin only) | ✅    | ✗     | ✗       |
| User Management          | ✅    | ✗     | ✗       |
| Category Management      | ✅    | ✗     | ✗       |
| Library Settings         | ✅    | ✗     | ✗       |
| Reports & Analytics      | ✅    | ✗     | ✗       |
| Activity Logs            | ✅    | ✗     | ✗       |
| View Own Fines           | ✅    | ✅    | ✅      |
| Notifications            | ✅    | ✅    | ✅      |

---

## Setup Guide

### Prerequisites
- Node.js v18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone & Install

```bash
# Backend
cd SLMS/backend
npm install

# Frontend
cd SLMS/frontend
npm install
```

### 2. Database Setup

```bash
# Create database
psql -U postgres -c "CREATE DATABASE smartlib;"

# Run schema
psql -U postgres -d smartlib -f backend/schema.sql
```

### 3. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/smartlib
JWT_SECRET=your_secure_secret_here_change_in_production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- **Admin**: `admin@smartlib.edu` / `admin123`
- **Staff**: `sarah@smartlib.edu` / `staff123`
- **Student**: `alice@student.edu` / `student123`
- 15 sample books across all categories

### 5. Start Development

```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

Access: `http://localhost:5173`

---

## Smart Features

### Automatic Fine Calculation
```
Fine = Days Overdue × Fine Per Day (configurable)
Example: 5 days × $5/day = $25.00
```

### Borrow Limits
- Students: 3 books max (configurable)
- Staff: 5 books max (configurable)
- Students with unpaid fines cannot borrow

### Reservations & Waitlist
- Students reserve unavailable books
- Automatic notification when book becomes available
- 3-day collection window (configurable)

### Book Renewal
- Up to 2 renewals per issue
- Extends due date by standard borrow period

### Overdue Detection
- Staff can sync overdue status with one click
- Automatic notifications sent to borrowers
- Status updated to `overdue` in database

---

## Configurable Settings (Admin)

| Setting                | Default | Description                    |
|------------------------|---------|--------------------------------|
| `fine_per_day`         | $5      | Fine per overdue day           |
| `max_borrow_days`      | 14      | Default borrow period          |
| `max_books_student`    | 3       | Max borrow limit for students  |
| `max_books_staff`      | 5       | Max borrow limit for staff     |
| `reservation_expiry`   | 3       | Days to collect reserved book  |
| `due_soon_alert_days`  | 2       | Days before due for reminder   |

---

## Production Deployment

### Backend (via PM2)
```bash
npm install -g pm2
cd backend && npm install --production
pm2 start src/index.js --name "smartlib-api"
pm2 save && pm2 startup
```

### Frontend (via Nginx)
```bash
cd frontend && npm run build
# Copy dist/ to Nginx web root
```

Sample Nginx config:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/smartlib;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Environment (Production)
```env
NODE_ENV=production
JWT_SECRET=<256-bit-random-secret>
DATABASE_URL=postgresql://user:pass@host/smartlib?sslmode=require
FRONTEND_URL=https://yourdomain.com
```

---

## Logo Design Concept

**SmartLib Logo** — Book + AI Checkmark

- Book shape (white pages) on gradient background
- Deep blue to cyan gradient (primary brand colors)
- Cyan checkmark to represent smart/verified system
- Minimal, modern, tech-inspired aesthetic
- Works at any size (SVG-based)

**Color Palette:**
- Deep Blue: `#1d4ed8`
- Sky Blue: `#3b82f6`
- Neon Cyan: `#06b6d4`
- Dark Background: `#0f172a`
- White Text: `#f1f5f9`

---

## License

MIT License — Free to use and modify.

---

*Built with React + Node.js + PostgreSQL*
