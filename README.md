# Public Grievance Redressal System

A MERN-stack application for citizens to submit grievances, officers to work on assigned grievances, and administrators to manage users, departments, complaint assignments and records.

## Main features

- Citizen, Officer and Admin role-based dashboards.
- Citizen registration and JWT-based login.
- Protected backend routes with role-based authorization.
- Citizens can create complaints and view only their own complaints.
- Officers can view and update only complaints assigned to them.
- Administrators can create officer accounts, view complaints, assign/unassign officers, manage departments and delete complaints.
- Complaint document upload (PDF, JPG, PNG; maximum 5 MB).
- Private complaint-document access checks.
- Password change and one-time, expiring password-reset links.
- Frontend authentication state persists across refreshes.
- Centralized frontend API configuration.

## Requirements

- Node.js 20.19+ (or a compatible current LTS release)
- npm
- MongoDB local instance or MongoDB Atlas database

## Setup

### 1. Backend

```bash
cd Backend
npm install
```

Copy `Backend/.env.example` to `Backend/.env` and set your own values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/grievance_system
JWT_SECRET=use_a_long_random_secret_value
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Never commit `.env` or share its credentials. Start the backend:

```bash
npm run dev
```

The API health check is `http://localhost:5000/api/health`.

### 2. Frontend

Open another terminal:

```bash
cd Frontend
npm install
```

Copy `Frontend/.env.example` to `Frontend/.env` if you need to change the API address. The default is `http://localhost:5000/api`.

Start the frontend:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Password reset email

For real email delivery, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `Backend/.env`. The reset link expires after one hour and can be used only once. In local development without SMTP configured, the reset link is printed in the backend terminal; it is never returned in the API response. SMTP must be configured before using this feature in production.

## Staff accounts

Public registration always creates a Citizen account. Officer accounts are created by an authenticated administrator from the Admin Dashboard. The first trusted Admin account must be provisioned directly in the database. Do not expose public role selection or a public admin-creation endpoint.

For a local development database, you can update a trusted existing account's `role` to `admin` in MongoDB Compass. Then log in with that account and assign `officer` to staff accounts as appropriate. Do not do this with an unverified account in production.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register citizen |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Authenticated | Current user |
| POST | `/api/auth/forgot-password` | Public | Request reset link |
| PUT | `/api/auth/reset-password/:token` | Reset token | Reset password |
| POST | `/api/auth/change-password` | Authenticated | Change own password |
| POST | `/api/complaints/create` | Citizen | Create complaint |
| GET | `/api/complaints/citizen/me` | Citizen | List own complaints |
| GET | `/api/complaints` | Admin, Officer | Paginated complaints (officers see assigned only) |
| PUT | `/api/complaints/update/:id` | Admin, assigned Officer | Update status |
| POST | `/api/complaints/:id/upload` | Complaint owner, Admin | Upload document |
| GET | `/api/complaints/:id/document` | Complaint owner, assigned Officer, Admin | Download document |
| GET | `/api/admin/users` | Admin | List users |
| POST | `/api/admin/officers` | Admin | Create officer account |
| POST | `/api/admin/department` | Admin | Create department |
| PUT | `/api/admin/assign/:id` | Admin | Assign or unassign officer |
| DELETE | `/api/admin/delete/:id` | Admin | Delete complaint |

Send the login token on protected requests as:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## File upload rules

Only PDF, JPEG and PNG uploads up to 5 MB are accepted. Uploaded files are not exposed through a public static directory; downloads pass through an authorization check.

## Notes

- Existing MongoDB records are retained; no database drop or destructive migration is included.
- Existing complaint document references are still supported by taking their stored basename when downloading.
- Keep the `Backend/uploads` directory writable by the backend process.
- The included `Backend/.env.example` and `Frontend/.env.example` are templates; create your own local `.env` files.
