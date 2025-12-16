# Vibe Coach Backend

This is the backend API for **Vibe Coach**, a financial tracking and coaching application. It is built with **NestJS**, **Prisma** (PostgreSQL), and integrates with **Google Gemini AI** for personalized financial advice.

## Architecture

The project follows a modular architecture using NestJS:

- **Users Module**: Manages user profiles and balances.
- **Transactions Module**: Handles incomes/expenses and updates balances automatically.
- **Goals Module**: Manages financial goals.
- **Chat Module**: AI integration for financial coaching.

## Setup

1.  **Install Dependencies**:

    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Create a `.env` file with:

    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/vibecoach?schema=public"
    GEMINI_API_KEY="your_gemini_api_key"
    ```

3.  **Database Setup**:

    ```bash
    npx prisma migrate dev
    npx prisma generate
    npx prisma db seed # Optional: Seeds initial data
    ```

4.  **Run Server**:
    ```bash
    npm run start:dev
    ```

## Testing

- **Unit/Integration Tests**: `npm run test`
- **Backend Verification Script**: `npx ts-node test-backend.ts` (Runs a full scenario test)
- **Model Test**: `npx ts-node test-models.ts` (Checks Gemini API availability)

## API Documentation

For detailed information on endpoints and how to use them in the frontend, please refer to [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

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

### Send Message to Chat

```json
{
  "userId": "user-uuid",
  "message": "How can I save more?"
}
```

## Business Logic

- **Transactions**: When creating a transaction, the user's current balance is automatically updated (add for INCOME, subtract for EXPENSE).
- **Chat**: The AI analyzes the current balance, monthly fixed costs, and last 5 one-time expenses to provide personalized advice.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
