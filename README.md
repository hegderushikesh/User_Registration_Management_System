# User Registration Management System (MERN Stack)

A full-stack **User Registration Management System** built with **MongoDB, Express.js, React.js (Vite), and Node.js**. The application provides complete user onboarding with profile picture uploads, client- and server-side validation, secure password hashing, and a responsive admin dashboard for viewing, searching, filtering, editing, activating/deactivating, and deleting users.

---

## Project Overview

This project separates the frontend React SPA and the backend Express REST API into two independent applications inside a clean monorepo layout. The backend enforces schema and request validation, hashes passwords with `bcryptjs`, stores uploaded profile images with `multer`, and persists user records in MongoDB via Mongoose. The frontend consumes the REST API through a centralized Axios client configured via Vite environment variables.

---

## Objectives

- Design a clean, modular MERN architecture with strict separation between frontend and backend.
- Implement secure user registration and update flows with non-bypassable server-side validation.
- Protect user credentials by hashing passwords before storage and excluding password hashes from all API responses.
- Provide a responsive user management dashboard supporting CRUD operations, status toggling, search, filtering, and pagination.
- Maintain production-ready repository hygiene using `.gitignore` and `.env.example` templates without committing secrets.

---

## Technology Stack

### Frontend
- **React.js (`^19.3.1`)** with **Vite (`^8.4.0`)**
- **React Router DOM (`^7.18.7`)** for client-side routing
- **Axios (`^1.21.1`)** for HTTP communication and request/response interception
- **CSS3** (custom properties, Flexbox, CSS Grid, responsive media queries)
- **Oxlint (`^1.94.0`)** for fast JavaScript/React linting

### Backend
- **Node.js (`v24+`)** & **Express.js (`^5.3.0`)**
- **MongoDB** & **Mongoose (`^9.13.1`)**
- **bcryptjs (`^3.0.3`)** for password hashing (salt rounds: `12`)
- **Multer (`^2.5.0`)** for `multipart/form-data` image uploads
- **express-validator (`^7.3.2`)** for request body, param, and query validation
- **CORS (`^2.8.6`)** & **dotenv (`^18.0.10`)**

---

## Application Features

- **Backend Health Monitoring**: Landing page (`/`) checks `GET /api/health` and displays live API and MongoDB connection status.
- **Responsive User Registration & Edit Form (`/register`, `/users/:id/edit`)**:
  - 15 form controls: Full Name, Email, Password, Confirm Password, Mobile Number, Age, Date of Birth, Gender radio buttons, Country dropdown, dependent State dropdown, Hobbies/Interests checkboxes, Profile Picture upload with live preview, Address textarea, Terms & Conditions checkbox, and Submit/Reset buttons.
  - Real-time field validation with inline errors cleared on correction.
  - Edit mode pre-fills user details and keeps password optional (never overwriting existing passwords when blank).
- **User Management Dashboard (`/users`, `/dashboard`)**:
  - Displays 10 columns: Profile Picture, Full Name, Email Address, Mobile Number, Gender, Age, Country, Registration Date, Account Status, and Actions (collapses into cards on mobile `<= 900px`).
  - **View**: Modal dialog (`UserDetailsModal`) and full details page (`/users/:id`) displaying complete profile details without password hashes.
  - **Edit & Update**: Navigates to `/users/:id/edit`, submits `PUT /api/users/:id`, and refreshes the dashboard with notifications.
  - **Activate / Deactivate**: Accessible toggle switch calling `PATCH /api/users/:id/status`.
  - **Delete**: Confirmation dialog (`ConfirmDialog`) calling `DELETE /api/users/:id` and cleaning up uploaded images from disk.
  - **Search, Filter & Pagination**: Debounced search by full name or email, status filter (`All Users`, `Active`, `Inactive`), and server-side pagination.

---

## Project Architecture

```text
User_Registration_Management_System/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── controllers/
│   │   └── userController.js          # User CRUD, search/filter, status handlers
│   ├── middleware/
│   │   ├── errorMiddleware.js         # 404 & centralized error formatter + upload cleanup
│   │   └── uploadMiddleware.js        # Multer storage, MIME/size limits, file deletion helpers
│   ├── models/
│   │   └── User.js                    # Mongoose schema, unique email index, bcrypt hooks
│   ├── routes/
│   │   └── userRoutes.js              # /api/users route definitions
│   ├── src/
│   │   ├── app.js                     # Express app, CORS, static /uploads, routes, error handlers
│   │   ├── server.js                  # Entry point: loads .env, connects DB, starts server
│   │   ├── config/
│   │   │   └── db.js                  # Mongoose connection via MONGODB_URI
│   │   ├── controllers/
│   │   │   └── healthController.js    # API & DB health endpoint handler
│   │   └── routes/
│   │       └── healthRoutes.js        # /api/health route
│   ├── uploads/
│   │   └── .gitkeep                   # Local storage for uploaded profile images
│   └── utils/
│       └── validators.js              # express-validator schemas & multipart normalizers
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                    # Route definitions & layout shell
        ├── main.jsx                   # React root with BrowserRouter
        ├── index.css                  # Responsive admin dashboard & form styles
        ├── components/
        │   ├── ConfirmDialog.jsx      # Reusable confirmation modal
        │   ├── ErrorBoundary.jsx      # React runtime error boundary
        │   ├── Navbar.jsx             # Top navigation bar
        │   ├── PageContainer.jsx      # Consistent page header/layout wrapper
        │   ├── SearchFilter.jsx       # Search input & status filter bar
        │   ├── StatusBadge.jsx        # Active/Inactive/status pill
        │   ├── UserDetailsModal.jsx   # Quick-view user details modal
        │   ├── UserDetailsView.jsx    # Shared user profile details grid
        │   ├── UserForm.jsx           # Reusable registration/edit form
        │   └── UserTable.jsx          # Responsive 10-column user table
        ├── pages/
        │   ├── Dashboard.jsx          # User management dashboard page
        │   ├── HomePage.jsx           # Health check & system overview page
        │   ├── NotFoundPage.jsx       # 404 fallback page
        │   ├── RegisterUser.jsx       # Create/edit user wrapper page
        │   └── UserDetailsPage.jsx    # Dedicated user details page (/users/:id)
        ├── services/
        │   ├── apiClient.js           # Axios instance & error normalization interceptors
        │   └── userService.js         # User API methods & upload URL resolver
        └── utils/
            ├── formOptions.js         # Gender, hobby, country, and dependent state data
            └── validation.js          # Client-side field and form validators
```

---

## Database Schema

Defined in `backend/models/User.js` (`users` collection):

| Field | Type | Constraints / Validation |
| :--- | :--- | :--- |
| `fullName` | `String` | Required, trimmed, 2–100 chars |
| `email` | `String` | Required, lowercase, trimmed, valid email format, **unique index (`email_1`)** |
| `password` | `String` | Required, min 8 chars, `select: false`, hashed via `bcryptjs`, stripped in `toJSON`/`toObject` |
| `mobileNumber` | `String` | Required, trimmed, `^\+?[0-9]{7,15}$` |
| `age` | `Number` | Required, integer between `1` and `120` |
| `dateOfBirth` | `Date` | Required, strictly before today |
| `gender` | `String` | Required, enum: `['Male', 'Female', 'Other', 'Prefer not to say']` |
| `country` | `String` | Required, trimmed, 2–100 chars |
| `state` | `String` | Required, trimmed, 2–100 chars |
| `hobbies` | `[String]` | Array of trimmed strings (1–50 chars each), default `[]` |
| `profilePicture` | `String` | Trimmed path/URL, default `''` |
| `address` | `String` | Trimmed, max 500 chars, default `''` |
| `termsAccepted` | `Boolean` | Required, must equal `true` |
| `status` | `String` | Enum: `['Active', 'Inactive']`, default `'Active'` |
| `createdAt` | `Date` | Auto-managed via `{ timestamps: true }` |
| `updatedAt` | `Date` | Auto-managed via `{ timestamps: true }` |

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body / Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Check API and MongoDB status | — |
| `POST` | `/users` | Register a new user | JSON or `multipart/form-data` (optional `profilePicture` image ≤ 2 MB) |
| `GET` | `/users` | List users with search, filter, and pagination | Query: `search`, `status` (`Active` \| `Inactive`), `page` (default `1`), `limit` (default `10`, max `100`) |
| `GET` | `/users/:id` | Get complete details for one user | Path param: MongoDB `ObjectId` |
| `PUT` | `/users/:id` | Update user details (empty password preserves existing hash) | JSON or `multipart/form-data` |
| `PATCH` | `/users/:id/status` | Activate or deactivate a user | JSON: `{ "status": "Active" \| "Inactive" }` |
| `DELETE` | `/users/:id` | Delete a user and any local uploaded image | Path param: MongoDB `ObjectId` |

Uploaded profile pictures are served statically at `http://localhost:5000/uploads/<filename>`.

### Standard JSON Response Shape

Success:
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": []
}
```

Error:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

---

## Installation Instructions

1. **Clone the repository**:
   ```bash
   git clone <your-repository-url>
   cd User_Registration_Management_System
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

---

## Environment Variable Configuration

Create `.env` files in both `backend/` and `frontend/` using the provided `.env.example` templates. **Never commit `.env` files to Git.**

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/user_registration_db
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## How to Run Backend

From the `backend/` directory:

```bash
# Development mode (auto-restarts on file changes via node --watch)
npm run dev

# Production mode
npm start
```

The API server runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

---

## How to Run Frontend

From the `frontend/` directory:

```bash
# Start Vite development server
npm run dev

# Build for production
npm run build

# Lint source files
npm run lint
```

The React application runs at `http://localhost:5173`.

---

## MongoDB Configuration

### Option 1: Local MongoDB
1. Install and start the MongoDB Community Server service (`mongod`).
2. Set `MONGODB_URI=mongodb://127.0.0.1:27017/user_registration_db` in `backend/.env`.

### Option 2: MongoDB Atlas
1. Create a free cluster in MongoDB Atlas and add a database user (use a username without `@`, or URL-encode special characters such as `@` as `%40`).
2. Whitelist your IP address under **Network Access**.
3. Copy the SRV connection string into `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster-host>/user_registration_db?retryWrites=true&w=majority
   ```

---

## Screenshots

> Add captured UI screenshots under `docs/screenshots/` before final submission if required by your grading rubric.

- **System Health Check (`/`)**: Displays live Express API and MongoDB connection status.
- **User Registration Form (`/register`)**: Responsive 2-column form with inline validation, dependent Country/State dropdowns, and image preview.
- **User Management Dashboard (`/users`)**: Search/filter toolbar, 10-column responsive table, status toggle switch, pagination, View modal, and Delete confirmation dialog.
- **User Profile Details (`/users/:id`)**: Dedicated details view showing profile image and complete metadata without password fields.

---

## Testing Instructions

1. **Frontend Lint & Build**:
   ```bash
   cd frontend
   npm run lint
   npm run build
   ```
2. **Backend API & Validation Testing (Postman / Thunder Client / curl)**:
   - Verify `GET http://localhost:5000/api/health` returns `200 OK` with `"database": { "status": "connected" }`.
   - Test `POST /api/users` with valid JSON and `multipart/form-data` image upload (`201 Created`).
   - Test negative cases: empty required fields (`400`), duplicate email (`409`), invalid ObjectId (`400`), nonexistent user (`404`), invalid MIME type (`400`), and `> 2 MB` image upload (`400`).
   - Test `GET /api/users?search=<name_or_email>&status=Active`, `PUT /api/users/:id` (with empty password and new password), `PATCH /api/users/:id/status`, and `DELETE /api/users/:id`.
3. **End-to-End UI Workflow**:
   - Open `http://localhost:5173`, register a user with an image, inspect the user on `/users` and `/users/:id`, toggle status between `Active` and `Inactive`, filter/search, edit details, and delete the record via the confirmation dialog.

---

## Future Improvements

- Add JWT-based administrator authentication and role-based access control (RBAC) for dashboard routes.
- Integrate cloud object storage (e.g., AWS S3 or Cloudinary) for profile picture uploads in production deployments.
- Add automated integration and E2E test suites (Jest/Supertest for backend and Playwright/Vitest for frontend).
- Add CSV/Excel export and bulk user status actions on the dashboard.
