# Transactions Module

This module handles all financial transactions (incomes and expenses) and ensures the user's balance is kept in sync.

## Features

- **Create Transaction**: Records a new transaction and automatically updates the user's `currentBalance`.
- **Get All Transactions**: Retrieves all transactions for a specific user, ordered by date (newest first).
- **Get Transaction by ID**: Retrieves details of a specific transaction.
- **Update Transaction**: Modifies an existing transaction.
  - **Logic**: Automatically recalculates the user's balance by reverting the old transaction's effect and applying the new one.
- **Delete Transaction**: Removes a transaction.
  - **Logic**: Automatically reverts the transaction's effect on the user's balance before deletion.

## Transaction Types

- **INCOME**: Adds to the user's balance.
- **EXPENSE**: Subtracts from the user's balance.

## Frequencies

- `UNIQUE`, `WEEKLY`, `MONTHLY`, `TRIMESTERLY`, `SEMESTERLY`, `ANNUAL`.
- _Note_: Currently, the frequency field is informational. Automatic recurrence generation is not yet implemented.

## Endpoints

- `POST /transactions`: Create a new transaction.
- `GET /transactions?userId=:userId`: List transactions for a user.

## JSON Payloads

### Create Transaction

```json
{
  "title": "Salary",
  "amount": 3000.0,
  "category": "Income",
  "type": "INCOME",
  "frequency": "MONTHLY",
  "userId": "user-uuid"
}
```

### Success Response (Create)

```json
{
  "id": "transaction-uuid",
  "title": "Salary",
  "amount": 3000.0,
  "category": "Income",
  "date": "2023-12-16T00:00:00.000Z",
  "type": "INCOME",
  "frequency": "MONTHLY",
  "userId": "user-uuid"
}
```

### List Transactions

Query: `?userId=user-uuid`

Response:

```json
[
  {
    "id": "transaction-uuid",
    "title": "Salary",
    "amount": 3000.0,
    "category": "Income",
    "date": "2023-12-16T00:00:00.000Z",
    "type": "INCOME",
    "frequency": "MONTHLY",
    "userId": "user-uuid"
  }
]
```

```

```
