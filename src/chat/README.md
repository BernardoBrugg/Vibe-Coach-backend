# Chat Module (Vibe Coach AI)

This module integrates with Google Gemini AI to provide personalized financial advice based on the user's real-time data.

## Backend Changes (migration to Firebase)

- **Data Fetching**: Now fetches User and Transaction data directly from Firestore collections (`users` and `transactions`) to construct the AI context.
- **Logic**: Filters transactions manually to calculate "Monthly Fixed Costs" and "Last 5 One-Time Expenses" to feed into the prompt.

## Endpoints

### `POST /chat`
Sends a message to the AI coach.

- **Body**:
  ```json
  {
    "userId": "firestore-doc-id",
    "message": "Can I afford to buy a new phone?"
  }
  ```
- **Process**:
  1. Backend fetches User profile (balance).
  2. Backend fetches User's transactions.
  3. Calculates financial context.
  4. Sends prompt + user message to Gemini.
  5. Returns advice.

- **Response**:
  ```json
  {
    "response": "Based on your current balance of 500 and recent expenses..."
  }
  ```

## Configuration

Requires valid `GEMINI_API_KEY` in `.env`.
