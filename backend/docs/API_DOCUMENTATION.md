
# SmartVault Backend API Documentation

## 1. Project Overview

SmartVault is a web-based application that allows users to securely store and manage their files, links, and applications.

## 2. Base URL

```text
http://localhost:5000
```

## 3. Authentication

SmartVault uses JSON Web Token (JWT) authentication.

Users must register and log in to receive an authentication token.

For protected endpoints, include the token in the request header:

```text
Authorization: Bearer <token>
```

## 4. Authentication API

### Register User

- Method: POST
- Endpoint: `/api/auth/register`
- Description: Creates a new user account.

### Login User

- Method: POST
- Endpoint: `/api/auth/login`
- Description: Authenticates a user and returns a JWT token.

## 5. Profile API

### Get User Profile

- Method: GET
- Endpoint: `/api/profile`
- Authentication: Required
- Description: Retrieves the authenticated user's profile.

## 6. Files API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/files/upload` | Upload a file |
| GET | `/api/files` | Retrieve saved files |
| GET | `/api/files/download/:id` | Download a file |
| PUT | `/api/files/:id` | Rename a file |
| DELETE | `/api/files/:id` | Delete a file |

Authentication is required for file operations.

## 7. Links API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/links/add` | Save a link |
| GET | `/api/links` | Retrieve saved links |
| PUT | `/api/links/:id` | Update a link |
| DELETE | `/api/links/:id` | Delete a link |

Authentication is required for link operations.

## 8. Apps API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/apps/add` | Save an application |
| GET | `/api/apps` | Retrieve saved applications |
| PUT | `/api/apps/:id` | Update an application |
| DELETE | `/api/apps/:id` | Delete an application |

Authentication is required for app operations.

## 9. Health Check API

### Check Server and Database

- Method: GET
- Endpoint: `/api/health`
- Description: Checks server status and database connection.

Example response:

```json
{
  "status": "OK",
  "database": "Connected"
}
```

## 10. Common HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request |
| 401 | Unauthorized |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## 11. Technologies Used

- Node.js
- Express.js
- SQLite Database
- JSON Web Token (JWT)
- REST API
- Postman / REST Client for API testing
