# Goals Module

This module allows users to set financial goals.

## Backend Changes (migration to Firebase)

- **Database**: Uses **Firestore**.
- **Data Model**:
  - `targetAmount`: Stored as `number`.

## Endpoints

### `POST /goals`
Creates a new financial goal.
- **Body**: `{ userId, title, targetAmount }`

### `GET /goals`
Fetches all goals. (Note: In a production app, you might want to filter by `userId`).

### `GET /goals/:id`
Fetches a single goal.

### `PATCH /goals/:id`
Updates a goal.

### `DELETE /goals/:id`
Deletes a goal.
