<div align="center">
  <img src="frontend/public/favicon.svg" width="80" height="80" alt="SmartLib Logo" />
  <h1>SmartLib</h1>
  <p><strong>Smart Library Management System</strong></p>
  <p>A full-stack, production-ready library management platform built for educational institutions.</p>

  <br />

  ![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)
  ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47A248?logo=mongodb&logoColor=white)
  ![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
  ![License](https://img.shields.io/badge/License-MIT-blue)

</div>

---

## ✨ Overview

**SmartLib** is a modern, full-stack Smart Library Management System designed for universities, colleges, and schools. It provides role-based dashboards for **Administrators**, **Staff**, and **Students** — covering everything from book cataloging and issue/return workflows to fine management, e-book downloads, community book suggestions, and real-time notifications.

### Key Highlights

- 🎨 **Professional white UI** — Clean, modern interface with subtle shadows and smooth animations
- 📚 **Complete book lifecycle** — Catalog, issue, return, renew, reserve, and download e-books
- 👥 **Three user roles** — Admin, Staff, and Student with tailored dashboards
- 💡 **Book suggestion system** — Students suggest titles, upvote community picks, admins review
- 📥 **E-Book downloads** — Instant PDF downloads for digital titles
- 🔔 **Real-time notifications** — Due dates, fines, availability changes, and suggestion updates
- 📊 **Analytics & reports** — Visual dashboards with Recharts for borrowing trends and usage insights
- 🌐 **Public catalog** — Browse books without logging in
- ⚙️ **Configurable settings** — Fine rates, borrow limits, reservation expiry — all admin-adjustable

---

## 🖼️ Screenshots

| Landing Page | Login | Dashboard |
|:---:|:---:|:---:|
| Professional landing with features, testimonials & CTA | Split-panel login with demo accounts | Role-based dashboard with analytics |

| Book Catalog | Suggestions | Admin Panel |
|:---:|:---:|:---:|
| Search, filter, and download e-books | Suggest and upvote community book picks | Manage books, users, fines & settings |

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---|:---|
| **Frontend** | React 18 · Vite · Tailwind CSS · Framer Motion |
| **Backend** | Node.js · Express.js · Mongoose |
| **Database** | MongoDB (Atlas or local) |
| **Auth** | JWT · bcrypt |
| **Charts** | Recharts |
| **QR Codes** | qrcode (server) · qrcode.react (client) |
| **Utilities** | Axios · date-fns · react-hot-toast · Lucide React |

---

## 📁 Project Structure

```
SLMS/
├── backend/
│   ├── src/
│   │   ├── index.js                 # Server entry point (port 5001)
│   │   ├── app.js                   # Express setup, middleware, routes
│   │   ├── db.js                    # MongoDB connection (Mongoose)
│   │   ├── seed.js                  # Database seeder with sample data
│   │   ├── controllers/
│   │   │   ├── authController.js    # Login, register, profile
│   │   │   ├── adminController.js   # Admin CRUD & analytics
│   │   │   ├── staffController.js   # Issue, return, renew
│   │   │   ├── studentController.js # Student dashboard & actions
│   │   │   └── suggestionController.js  # Book suggestions
│   │   ├── middleware/
│   │   │   └── auth.js              # JWT verification & role guard
│   │   ├── models/                  # Mongoose schemas
│   │   │   ├── User.js
│   │   │   ├── Book.js             # Includes e-book fields
│   │   │   ├── Category.js
│   │   │   ├── Issue.js
│   │   │   ├── Return.js
│   │   │   ├── Fine.js
│   │   │   ├── Reservation.js
│   │   │   ├── Notification.js
│   │   │   ├── ActivityLog.js
│   │   │   ├── LibrarySetting.js
│   │   │   ├── Counter.js
│   │   │   └── BookSuggestion.js
│   │   └── routes/
│   │       ├── authRoutes.js
│   │       ├── adminRoutes.js
│   │       ├── staffRoutes.js
│   │       ├── studentRoutes.js
│   │       └── bookRoutes.js        # Public book browsing
│   ├── schema.sql                   # Reference schema
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── App.jsx                  # Root with React Router
    │   ├── main.jsx                 # Entry point
    │   ├── index.css                # Global styles + Tailwind layers
    │   ├── context/
    │   │   └── AuthContext.jsx      # Auth state & API integration
    │   ├── lib/
    │   │   └── api.js               # Axios client (all endpoints)
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx  # Sidebar + top bar layout
    │   ├── components/ui/           # Reusable UI components
    │   │   ├── SmartLibLogo.jsx
    │   │   ├── StatCard.jsx
    │   │   ├── Modal.jsx
    │   │   ├── BookCard.jsx
    │   │   ├── SearchBar.jsx
    │   │   ├── Pagination.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   └── NotificationBadge.jsx
    │   └── pages/
    │       ├── LandingPage.jsx      # Public landing page
    │       ├── PublicBooks.jsx       # Public book catalog
    │       ├── Login.jsx            # Sign in with demo accounts
    │       ├── Register.jsx         # Student registration
    │       ├── NotFound.jsx
    │       └── dashboard/
    │           ├── admin/           # 11 admin pages
    │           ├── staff/           # 6 staff pages
    │           ├── student/         # 7 student pages
    │           └── shared/          # Profile page
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🗄️ Data Models

| Collection | Purpose |
|:---|:---|
| `users` | All users with role, department, student/staff IDs |
| `books` | Full catalog with e-book support, QR codes, cover images |
| `categories` | Book categories with color coding |
| `issues` | Borrow records with due dates and overdue tracking |
| `returns` | Return transactions linked to issues |
| `fines` | Fine records with status (pending / paid / waived) |
| `reservations` | Book reservations with expiry dates |
| `notifications` | In-app alerts (due soon, overdue, reserved, fines) |
| `activitylogs` | Full audit trail of all system actions |
| `librarysettings` | Admin-configurable system parameters |
| `booksuggestions` | Community book suggestions with upvotes |
| `counters` | Auto-incrementing ID sequences |

---

## 🔌 API Reference

### Authentication — `/api/auth`

| Method | Endpoint | Description | Auth |
|:---|:---|:---|:---:|
| `POST` | `/login` | Login & receive JWT | ✗ |
| `POST` | `/register` | Register a new student account | ✗ |
| `GET` | `/me` | Get current authenticated user | ✔ |
| `PUT` | `/profile` | Update own profile | ✔ |
| `PUT` | `/change-password` | Change password | ✔ |

### Public — `/api/books`

| Method | Endpoint | Description | Auth |
|:---|:---|:---|:---:|
| `GET` | `/search` | Search books with filters & pagination | ✗ |
| `GET` | `/categories` | List all categories | ✗ |
| `GET` | `/:id/availability` | Check real-time availability | ✗ |

### Admin — `/api/admin`

| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/dashboard` | Dashboard analytics & stats |
| `CRUD` | `/books` · `/books/:id` | Full book management |
| `CRUD` | `/categories` | Category management |
| `CRUD` | `/users` | User management (create, edit, toggle) |
| `GET` | `/issues` | All issue records |
| `GET/PUT` | `/fines` · `/fines/:id/waive` | Fine management |
| `GET` | `/reports` | Analytics with date range |
| `CRUD` | `/notifications` | Send & manage notifications |
| `GET` | `/activity-logs` | System audit trail |
| `CRUD` | `/settings` | Library configuration |
| `GET/PUT` | `/suggestions` | Review & manage book suggestions |

### Staff — `/api/staff`

| Method | Endpoint | Description |
|:---|:---|:---|
| `POST` | `/issue` | Issue a book to a student |
| `POST` | `/return` | Process a book return |
| `POST` | `/renew` | Renew an active issue |
| `GET` | `/issues` | View active issues |
| `POST` | `/collect-fine` | Record fine payment |
| `GET` | `/search-users` | Search borrowers |
| `POST` | `/mark-overdue` | Sync overdue status |

### Student — `/api/student`

| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/dashboard` | Personal dashboard data |
| `GET` | `/history` | Borrow history |
| `GET` | `/fines` | View own fines |
| `GET` | `/notifications` | Get notifications |
| `PUT` | `/notifications/:id/read` | Mark as read |
| `POST` | `/reserve` | Reserve a book |
| `DELETE` | `/reserve/:id` | Cancel reservation |
| `GET/POST` | `/suggestions` | Suggest & upvote books |

---

## 👥 User Roles & Permissions

| Feature | Admin | Staff | Student |
|:---|:---:|:---:|:---:|
| Dashboard with analytics | ✅ | ✅ | ✅ |
| Add / Edit / Delete books | ✅ | — | — |
| Browse & search books | ✅ | ✅ | ✅ |
| Download e-books | ✅ | ✅ | ✅ |
| Issue books to students | ✅ | ✅ | — |
| Process returns | ✅ | ✅ | — |
| Renew active issues | ✅ | ✅ | — |
| Reserve unavailable books | — | — | ✅ |
| Collect fine payments | ✅ | ✅ | — |
| Waive fines | ✅ | — | — |
| Manage users | ✅ | — | — |
| Manage categories | ✅ | — | — |
| Configure library settings | ✅ | — | — |
| View reports & analytics | ✅ | — | — |
| View activity logs | ✅ | — | — |
| Send notifications | ✅ | — | — |
| Suggest books | — | — | ✅ |
| Review suggestions | ✅ | — | — |
| View own fines & history | ✅ | ✅ | ✅ |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local install or [MongoDB Atlas](https://cloud.mongodb.com) free tier)
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/OshimPathan/SLMS.git
cd SLMS
```

### 2. Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 3. Configure Environment

Create `backend/.env`:

```env
PORT=5001
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smartlib
JWT_SECRET=your_secure_secret_here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

### 4. Seed the Database

```bash
cd backend
npm run seed
```

This creates sample data including:

| Account | Email | Password |
|:---|:---|:---|
| **Admin** | `admin@smartlib.edu` | `admin123` |
| **Staff** | `sarah@smartlib.edu` | `staff123` |
| **Student** | `alice@student.edu` | `student123` |

Plus 15+ sample books across multiple categories with e-book URLs.

### 5. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## ⚙️ Configurable Settings

Administrators can adjust these from the Settings page:

| Setting | Default | Description |
|:---|:---:|:---|
| Fine per day | $5.00 | Amount charged per overdue day |
| Max borrow days | 14 | Standard loan period |
| Max books (student) | 3 | Simultaneous borrow limit |
| Max books (staff) | 5 | Simultaneous borrow limit |
| Reservation expiry | 3 days | Time to collect a reserved book |
| Due-soon alert | 2 days | Days before due to trigger reminder |

---

## 📦 Smart Features

### Automatic Fine Calculation
Fines are computed automatically when a book is returned past its due date:
```
Fine = Days Overdue × Fine Per Day (admin-configurable)
```

### Book Reservations & Waitlist
- Students can reserve currently-unavailable books
- Automatic notification when the book becomes available
- Configurable collection window before the reservation expires

### E-Book Downloads
- Books can have an associated PDF e-book URL
- Students and staff can download instantly from the catalog
- Public catalog visitors can also access e-books

### Book Suggestion System
- Students suggest new titles with author and reason
- Community upvoting to surface popular requests
- Admins review, approve, or reject suggestions
- Automatic notifications on status changes

### Overdue Detection
- Staff can synchronize overdue status with one click
- Affected students receive automatic notifications
- Fine records created upon return

---

## 🚢 Production Deployment

### Backend

```bash
npm install -g pm2
cd backend && npm install --production
pm2 start src/index.js --name "smartlib-api"
pm2 save && pm2 startup
```

### Frontend

```bash
cd frontend && npm run build
# Deploy the dist/ folder to any static host (Nginx, Vercel, Netlify, etc.)
```

### Nginx Reverse Proxy (example)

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
        proxy_pass http://localhost:5001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Production Environment Variables

```env
NODE_ENV=production
PORT=5001
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/smartlib
JWT_SECRET=<generate-a-strong-256-bit-secret>
FRONTEND_URL=https://yourdomain.com
```

---

## 🎨 Design

SmartLib features a clean, professional **white theme** designed for readability and daily use:

- **White & gray-50 backgrounds** with subtle shadows and borders
- **Blue accent color** (`#2563eb`) for primary actions and branding
- **Role-specific color accents** — Cyan (Admin), Blue (Staff), Purple (Student)
- **Framer Motion animations** for smooth page transitions and micro-interactions
- **Fully responsive** layout for desktop, tablet, and mobile devices
- **Inter font family** for clean, professional typography

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute.

---

<div align="center">
  <p>Built with ❤️ using React, Node.js & MongoDB</p>
</div>
