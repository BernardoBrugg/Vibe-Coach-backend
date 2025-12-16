# Chat Module (AI Financial Coach)

This module integrates with Google's Gemini AI to provide personalized financial advice based on the user's actual data.

## Features

- **Generate Advice**: Sends user data and a specific question to the AI model to get a tailored response.

## Logic

1.  **Data Aggregation**: When a chat request is received, the service fetches the user's transaction history.
2.  **Context Building**: It calculates:
    - **Current Balance**: From the user profile.
    - **Monthly Fixed Costs**: Sum of transactions with `frequency: MONTHLY` and `type: EXPENSE`.
    - **Recent Spending**: The last 5 transactions with `frequency: UNIQUE` and `type: EXPENSE`.
3.  **Prompt Engineering**: Constructs a prompt including this financial context and the user's message.
4.  **AI Interaction**: Calls the Gemini API (`gemini-flash-latest`) to generate a friendly, helpful response.

## Endpoints

- `POST /chat`: Send a message to the AI coach and receive a response.

## JSON Payloads

### Send Message

```json
{
  "userId": "user-uuid",
  "message": "How can I save more?"
}
```

### Success Response

```json
{
  "response": "Based on your current balance of $5000.00 and monthly fixed costs of $2000.00, consider reducing one-time expenses like unnecessary purchases. Here are some tips..."
}
```

## Configuration

- Requires `GEMINI_API_KEY` in the `.env` file.
