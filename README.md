# Public Grievance Redressal System

A full-stack web application built using the **MERN Stack** that allows citizens to submit and track public grievances while enabling government officers and administrators to manage and resolve complaints efficiently.

The system provides role-based access, complaint management, officer assignment, document uploads, and email-based password recovery.

## Project Overview

The Public Grievance Redressal System aims to simplify the process of registering, managing, and tracking public complaints through a centralized web platform.

It provides three types of users:

- **Citizen:** Can register, log in, submit grievances, upload supporting documents, and track complaint status.
- **Officer:** Can view assigned complaints and update their progress.
- **Admin:** Can manage officers, departments, and complaint assignments.

## Key Features

### Authentication and Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for Citizens, Officers, and Admins.
- Password change and email-based password recovery.

### Citizen Module
- Submit new grievances.
- View submitted complaints.
- Track complaint status.
- Upload supporting documents.
- View complaint details and updates.

### Officer Module
- View assigned complaints.
- Access complaint details.
- Update complaint status.
- Manage assigned grievance progress.

### Admin Module
- Manage officer accounts.
- Manage departments.
- View and manage complaints.
- Assign complaints to officers.
- Monitor grievance management activities.

### Additional Features
- MongoDB database integration.
- Secure document uploads with file type and size validation.
- Email notifications and password-reset emails using Nodemailer and SMTP.
- Protected backend API routes.
- Responsive frontend interface.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios, REST APIs |
| File Uploads | Multer |
| Email Service | Nodemailer, SMTP |
| Development Tools | VS Code, Postman, Git, GitHub |

## Project Structure

```text
Public-Grievance-Redressal-System/
│
├── Backend/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── model/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── Frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── docs/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (20.19 or newer recommended)
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/DevVadher/public-grievance-redressal-system.git
```

Navigate to the project directory:

```bash
cd public-grievance-redressal-system
```

### 2. Backend Setup

Navigate to the Backend folder:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file by copying the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Configure your environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/grievance_system
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM=your_email@gmail.com
```

Update the MongoDB connection string and SMTP credentials according to your configuration.

Start the backend development server:

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

API health check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

Open another terminal and navigate to the Frontend folder:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend `.env` file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Configure the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local development URL displayed by Vite, normally:

```text
http://localhost:5173
```

## Database Configuration

The application uses MongoDB with Mongoose for database operations.

You can use either:

- Local MongoDB installation.
- MongoDB Atlas cloud database.

Update the `MONGO_URI` variable in `Backend/.env` with your database connection string.

The application connects to MongoDB when the backend starts.

## SMTP Configuration

Nodemailer is used for sending password-reset emails.

To configure Gmail SMTP:

1. Enable 2-Step Verification in your Google Account.
2. Generate a Google App Password.
3. Add the SMTP credentials to `Backend/.env`.
4. Restart the backend server.

Never commit your actual SMTP credentials to GitHub.

SMTP configuration is optional for running the application, but it is required for email delivery.

## Security

The application includes security measures such as:

- Password hashing.
- JWT-based authentication.
- Role-based authorization.
- Protected API endpoints.
- Complaint ownership checks.
- File type and size validation.
- Secure password-reset token handling.
- Environment-based configuration.

For additional security and testing information, refer to the `docs/SECURITY-AND-TESTING.md` file.

## Testing

Backend APIs can be tested using Postman.

Recommended testing scenarios:

- Citizen registration and login.
- Officer and admin authentication.
- Complaint creation and retrieval.
- Officer assignment.
- Complaint status updates.
- Document uploads.
- Password changes.
- Password-reset email functionality.
- Unauthorized API access.

## Future Improvements

- Deploy the application to a cloud hosting platform.
- Add advanced complaint analytics and reporting.
- Introduce complaint priority and escalation workflows.
- Add real-time notifications.
- Improve automated testing and API documentation.

## Author

**Your Name**

M.Sc. Information Technology

GitHub: https://github.com/YOUR_USERNAME

---

*This project was developed as a full-stack MERN application to demonstrate practical skills in frontend development, backend API development, database management, authentication, authorization, and application security.*