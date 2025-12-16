# API Documentation & Frontend Usage Guide

This document outlines the API endpoints, data structures, and usage patterns for the Vibe Coach frontend.

## Base URL
`http://localhost:5010`

---

## 1. Users

### **Create User**
- **Endpoint**: `POST /users`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "name": "John Doe",
    "monthlyIncome": 5000,   // Optional
    "fixedExpenses": 2000    // Optional
  }
  ```
- **Response**: User object.

### **Get User Details**
- **Endpoint**: `GET /users/:id`
- **Usage**: Call this on app load to get the user's profile and `currentBalance`.
- **Response**:
  ```json
  {
    "id": "uuid...",
    "email": "user@example.com",
    "name": "John Doe",
    "currentBalance": "1500.50",
    "monthlyIncome": "5000",
    "fixedExpenses": "2000"
  }
  ```

### **Update User**
- **Endpoint**: `PATCH /users/:id`
- **Body**: Any subset of Create User fields.

---

## 2. Transactions

### **Create Transaction**
- **Endpoint**: `POST /transactions`
- **Logic**: Creating a transaction automatically updates the user's `currentBalance`.
- **Body**:
  ```json
  {
    "userId": "uuid-of-user",
    "title": "Grocery Shopping",
    "amount": 150.50,
    "category": "Food",
    "type": "EXPENSE",       // "INCOME" or "EXPENSE"
    "frequency": "UNIQUE",   // "UNIQUE", "WEEKLY", "MONTHLY", etc.
    "date": "2023-10-27T10:00:00Z" // Optional, defaults to now
  }
  ```

### **Get Transactions**
- **Endpoint**: `GET /transactions?userId=:userId`
- **Usage**: Fetch this list to display the history. Ordered by date descending.
- **Response**: Array of Transaction objects.

### **Update Transaction**
- **Endpoint**: `PATCH /transactions/:id`
- **Logic**: Automatically recalculates user balance (reverts old, applies new).
- **Body**: Any subset of Create Transaction fields.

### **Delete Transaction**
- **Endpoint**: `DELETE /transactions/:id`
- **Logic**: Automatically reverts the transaction amount from user balance.

---

## 3. Goals

### **Create Goal**
- **Endpoint**: `POST /goals`
- **Body**:
  ```json
  {
    "userId": "uuid-of-user",
    "title": "New Laptop",
    "targetAmount": 2000
  }
  ```

### **Get Goals**
- **Endpoint**: `GET /goals`
- **Note**: Currently returns ALL goals. You might want to filter by user in the frontend or request a backend update to filter by `userId`.

---

## 4. AI Chat (Vibe Coach)

### **Send Message**
- **Endpoint**: `POST /chat`
- **Usage**: Use this for the chat interface.
- **Body**:
  ```json
  {
    "userId": "uuid-of-user",
    "message": "How can I save more money for my laptop?"
  }
  ```
- **Response**:
  ```json
  {
    "response": "Based on your spending on Food this month..."
  }
  ```

---

## Frontend Integration Tips

### **State Management**
1.  **User Context**: Store the `User` object globally.
    - Refresh `User` data whenever a **Transaction** is created, updated, or deleted, because the `currentBalance` changes on the backend.
2.  **Transactions List**:
    - When adding a transaction, you can optimistically update the UI, but ensure you re-fetch or update the User balance to stay in sync.

### **Flow Example: Adding an Expense**
1.  User fills out "Add Expense" form.
2.  Frontend calls `POST /transactions`.
3.  On success:
    - Add the new transaction to the local transactions list.
    - **Crucial**: Re-fetch the User object (`GET /users/:id`) to update the displayed "Current Balance".

### **Flow Example: Chatting with Coach**
1.  User opens Chat tab.
2.  User types: "Can I afford a vacation?"
3.  Frontend calls `POST /chat` with `userId` and `message`.
4.  Backend analyzes real-time balance and recent expenses.
5.  Frontend displays the AI's text response.

## Enums

**TransactionType**:
- `INCOME`
- `EXPENSE`

**Frequency**:
- `UNIQUE`
- `WEEKLY`
- `MONTHLY`
- `TRIMESTERLY`
- `SEMESTERLY`
- `ANNUAL`
