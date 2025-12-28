# Auth Module

This module handles authentication using Google Sign-In and JWT sessions.

## Endpoints

### POST /auth/google
Verifies a Google ID Token.

**Input:**
```json
{
  "token": "GOOGLE_ID_TOKEN"
}
```

**Output (Existing User):**
```json
{
  "token": "JWT_ACCESS_TOKEN",
  "user": { ... },
  "isNewUser": false
}
```

**Output (New User):**
```json
{
  "token": null,
  "email": "user@gmail.com",
  "name": "User Name",
  "picture": "...",
  "isNewUser": true
}
```

### POST /auth/register
Registers a new user after they have been verified by Google (or purely manual if supported).

**Input:**
```json
{
  "email": "user@gmail.com",
  "name": "User Name",
  "monthlyIncome": 5000,
  "fixedExpenses": 2000
}
```

**Output:**
```json
 {
  "token": "JWT_ACCESS_TOKEN",
  "user": { ... }
}
```

## Setup

Ensure `GOOGLE_CLIENT_ID` and `JWT_SECRET` are set in your `.env` file.
