# Users Module

This module manages User data, including profiles and balances.

## Backend Changes (migration to Firebase)

- **Database**: Now uses **Firestore** instead of PostgreSQL/Prisma.
- **Data Model**:
  - `id`: Auto-generated string by Firestore (document ID).
  - `currentBalance`: Stored as a `number` (previously `Decimal` in Prisma).
  - `monthlyIncome`: Stored as a `number`.
  - `fixedExpenses`: Stored as a `number`.

## Endpoints

### `POST /users`
Creates a new user.
- **Body**: `{ email, name, monthlyIncome?, fixedExpenses? }`
- **Returns**: Created User object.

### `GET /users/:id`
Retrieves a user by their Firestore Document ID.

### `GET /users`
Retrieves all users.

### `PATCH /users/:id`
Updates user details.

### `DELETE /users/:id`
Removes a user.

## Frontend Usage

- Expect `currentBalance` and other monetary values to be standard Javascript `numbers`, not strings.
- Pass the `userId` (Firestore Doc ID) when creating goals or transactions.
