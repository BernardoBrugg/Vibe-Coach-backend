# Goals Module

This module allows users to set and manage financial goals.

## Features

- **Create Goal**: Sets a new financial target (e.g., "Buy a Car", "Emergency Fund").
- **Get All Goals**: Retrieves all goals in the system.
- **Get Goal by ID**: Retrieves details of a specific goal.
- **Update Goal**: Modifies goal details (title, target amount).
- **Delete Goal**: Removes a goal.

## Logic

- Goals are linked to a specific user.
- Currently, goals are standalone targets. Future improvements could include tracking progress based on savings or specific transactions.

## Endpoints

- `POST /goals`: Create a new goal.
- `GET /goals`: List all goals.
- `GET /goals/:id`: Get a goal by ID.
- `PATCH /goals/:id`: Update a goal.
- `DELETE /goals/:id`: Delete a goal.

## JSON Payloads

### Create Goal

```json
{
  "title": "Buy a Car",
  "targetAmount": 20000.0,
  "userId": "user-uuid"
}
```

### Update Goal

```json
{
  "title": "Buy a New Car",
  "targetAmount": 25000.0
}
```

### Success Response (Create/Get)

```json
{
  "id": "goal-uuid",
  "title": "Buy a Car",
  "targetAmount": 20000.0,
  "userId": "user-uuid"
}
```
