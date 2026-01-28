# Transactions Module

This module enables adding income and expenses, automatically updating the user's balance.

## Backend Changes (migration to Firebase)

- **Database**: Uses **Firestore**.
- **Transactional Consistency**: Relies on `firestore.runTransaction` to ensure that creating/updating/deleting a transaction typically updates the User's `currentBalance` at the same time.
- **Types**:
  - `TransactionType` and `Frequency` are now handled as string Enums locally defined in the project.

## Enums

### TransactionType
- `INCOME`
- `EXPENSE`

### Frequency
- `UNIQUE`
- `WEEKLY`
- `MONTHLY`
- `TRIMESTERLY`
- `SEMESTERLY`
- `ANNUAL`

## Endpoints

### `POST /transactions`
Creates a transaction and updates user balance.
- **Body**: `{ userId, title, amount, category, type, frequency, date? }`

### `GET /transactions?userId=<id>`
Fetches all transactions for a specific user.
- **Returns**: Array of transactions, ordered by date descending.

### `PATCH /transactions/:id`
Updates a transaction. Safely recalculates the user's balance by reverting the old amount and applying the new one.

### `DELETE /transactions/:id`
Deletes a transaction and reverts its effect on the user's balance.
