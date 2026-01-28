# Auth Module

This module handles authentication using Google Sign-In and JWT sessions.

## Backend Changes (migration to Firebase)

- **Database**: Uses **Firestore**.
- **User Creation**: Checks or creates users in the `users` Firestore collection upon Google Login.

## Protection

All routes are protected by default using a global JWT Guard.

To make a route public (bypass authentication), use the `@Public()` decorator:

```typescript
import { Public } from '../auth/public.decorator';

@Public()
@Get('public-route')
findAll() { ... }
```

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

Ensure `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` and `JWT_SECRET` are set in your `.env` file.
