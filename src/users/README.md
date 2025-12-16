# Users Module

This module manages user data, including their profile and current financial balance.

## Features

- **Create User**: Registers a new user with an initial balance (default 0).
- **Get All Users**: Retrieves a list of all registered users.
- **Get User by ID**: Retrieves details of a specific user.
- **Update User**: Updates user information (email, name, monthly income, fixed expenses).
- **Delete User**: Removes a user and all associated data (transactions, goals) via database cascade.

## Logic

- The `currentBalance` is automatically updated when transactions are created, updated, or deleted via the Transactions module.
- `monthlyIncome` and `fixedExpenses` are optional fields that can be used for financial analysis.

## Endpoints

- `POST /users`: Create a new user.
- `GET /users`: List all users.
- `GET /users/:id`: Get a user by ID.
- `PATCH /users/:id`: Update a user.
- `DELETE /users/:id`: Delete a user.

## JSON Payloads

### Create User

```json
{
  "email": "user@example.com",
  "name": "User Name",
  "monthlyIncome": 5000.0,
  "fixedExpenses": 2000.0
}
```

### Update User

```json
{
  "name": "New Name",
  "monthlyIncome": 6000.0
}
```

### Success Response (Create/Get)

```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "name": "User Name",
  "currentBalance": 0.0,
  "monthlyIncome": 5000.0,
  "fixedExpenses": 2000.0
}
```
