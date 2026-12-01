# SmartVault – Backend Development

## 1. Project Overview

SmartVault is a web-based storage management application designed to help users store, organize, and manage their important files, links, and applications in one place.

The backend provides RESTful APIs for user authentication, file management, link management, and application management.

## 2. Technologies Used

- Node.js
- Express.js
- SQLite
- Better-SQLite3
- JSON Web Token (JWT)
- Bcrypt Password Hashing
- Multer File Upload
- REST API
- Postman / REST Client for API Testing

## 3. Backend Features

### User Authentication
- User Registration
- User Login
- Password Hashing
- JWT Token Authentication
- Protected API Routes

### File Management
- Upload Files
- Retrieve Files
- Download Files
- Rename Files
- Delete Files

### Link Management
- Add Links
- Retrieve Saved Links
- Update Links
- Delete Links

### Application Management
- Add Applications
- Retrieve Saved Applications
- Update Applications
- Delete Applications

## 4. Database Structure

The application uses SQLite to store structured application data.

The database contains the following tables:

- `users` – Stores user account information
- `files` – Stores file metadata
- `links` – Stores saved links
- `apps` – Stores saved application details

Uploaded files are managed through the backend file upload system.

## 5. API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |

### Profile

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile` | Retrieve authenticated user profile |

### Files

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/files/upload` | Upload a file |
| GET | `/api/files` | Retrieve files |
| GET | `/api/files/download/:id` | Download a file |
| PUT | `/api/files/:id` | Rename a file |
| DELETE | `/api/files/:id` | Delete a file |

### Links

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/links/add` | Save a link |
| GET | `/api/links` | Retrieve saved links |
| PUT | `/api/links/:id` | Update a link |
| DELETE | `/api/links/:id` | Delete a link |

### Applications

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/apps/add` | Save an application |
| GET | `/api/apps` | Retrieve saved applications |
| PUT | `/api/apps/:id` | Update an application |
| DELETE | `/api/apps/:id` | Delete an application |

## 6. Authentication

SmartVault uses JSON Web Token (JWT) authentication to protect private API endpoints.

After successful login, the user receives a token.

The token must be included in the request header for protected endpoints:

```text
Authorization: Bearer <token>
```

## 7. Server Configuration

**Local Server URL**

```text
http://localhost:5000
```

**Health Check Endpoint**

```text
http://localhost:5000/api/health
```

The health check endpoint verifies the server status and database connection.

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- Visual Studio Code

### Steps to Run

1. Clone or download the SmartVault project.
2. Open the backend folder in Visual Studio Code.
3. Install the required dependencies:

   ```bash
   npm install
   ```

4. Start the backend server:

   ```bash
   node server.js
   ```

5. The server will run at:

   ```text
   http://localhost:5000
   ```

6. Use Postman or the REST Client extension to test the API endpoints.

## 9. API Testing

The backend APIs were tested using the REST Client extension in Visual Studio Code.

The following operations were tested:

- User Registration and Login
- JWT Protected Profile Access
- File Upload, Retrieval, Download, Rename, and Delete
- Link Add, Retrieve, Update, and Delete
- Application Add, Retrieve, Update, and Delete
- Server and Database Health Check

## 10. API Documentation

Detailed API information is available in:

```text
docs/API_DOCUMENTATION.md
```

This document describes the API endpoints, HTTP methods, authentication requirements, and response information.

## 11. Security Note

JWT authentication and password hashing are used to improve account security.

For production deployment, configure a strong secret key using environment variables and avoid using development default secrets.

## 12. Conclusion

SmartVault backend provides RESTful services for authentication and storage management. The application uses Node.js, Express.js, and SQLite to support file, link, and application management operations.

The backend demonstrates the implementation of authentication, database operations, file uploads, and CRUD functionality in a full-stack web application.