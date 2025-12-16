import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5010';

async function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(retries = 10) {
  for (let i = 0; i < retries; i++) {
    try {
      await fetch(`${API_URL}/users`);
      return true;
    } catch (e) {
      await wait(1000);
    }
  }
  return false;
}

async function main() {
  console.log('--- 1. Verifying Seed Data (Direct DB Access) ---');
  const user = await prisma.user.findUnique({
    where: { email: 'john.doe@example.com' },
    include: { transactions: true, goals: true },
  });

  if (user) {
    console.log('✅ Seeded User found:', user.email);
    console.log(`✅ User has ${user.transactions.length} transactions`);
    console.log(`✅ User has ${user.goals.length} goals`);
  } else {
    console.error(
      '❌ Seeded User NOT found. Did you run "npx prisma db seed"?',
    );
  }

  console.log('\n--- 2. Waiting for API Server ---');
  const isServerUp = await waitForServer();
  if (!isServerUp) {
    console.error('❌ Server is not reachable at ' + API_URL);
    console.log(
      'Please start the server with "npm run start:dev" in another terminal.',
    );
    return;
  }
  console.log('✅ Server is up!');

  console.log('\n--- 3. Testing User CRUD ---');
  // Create
  const newUserEmail = `test_${Date.now()}@example.com`;
  let newUserId = '';

  console.log('Creating user...');
  const createRes = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: newUserEmail,
      name: 'Test User',
      monthlyIncome: 3000,
      fixedExpenses: 1000,
    }),
  });

  if (createRes.ok) {
    const created = await createRes.json();
    newUserId = created.id;
    console.log('✅ Create User successful:', created.email);
  } else {
    console.error('❌ Create User failed:', await createRes.text());
  }

  if (newUserId) {
    // Read (Get One)
    const getRes = await fetch(`${API_URL}/users/${newUserId}`);
    if (getRes.ok) console.log('✅ Get User successful');
    else console.error('❌ Get User failed');

    // Update
    const updateRes = await fetch(`${API_URL}/users/${newUserId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name' }),
    });
    if (updateRes.ok) console.log('✅ Update User successful');
    else console.error('❌ Update User failed');

    // --- Transactions CRUD ---
    console.log('\n--- 3.1 Testing Transactions CRUD ---');
    let transactionId = '';
    const createTxRes = await fetch(`${API_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Transaction',
        amount: 100,
        category: 'Test',
        type: 'EXPENSE',
        frequency: 'UNIQUE',
        userId: newUserId,
      }),
    });

    if (createTxRes.ok) {
      const tx = await createTxRes.json();
      transactionId = tx.id;
      console.log('✅ Create Transaction successful');
    } else {
      console.error('❌ Create Transaction failed:', await createTxRes.text());
    }

    if (transactionId) {
      const getTxRes = await fetch(
        `${API_URL}/transactions?userId=${newUserId}`,
      );
      if (getTxRes.ok) {
        const txs = await getTxRes.json();
        if (Array.isArray(txs) && txs.length > 0)
          console.log('✅ Get Transactions successful');
        else console.error('❌ Get Transactions returned empty or invalid');
      } else console.error('❌ Get Transactions failed');
    }

    // --- Goals CRUD ---
    console.log('\n--- 3.2 Testing Goals CRUD ---');
    let goalId = '';
    const createGoalRes = await fetch(`${API_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Test Goal',
        targetAmount: 500,
        userId: newUserId,
      }),
    });

    if (createGoalRes.ok) {
      const goal = await createGoalRes.json();
      goalId = goal.id;
      console.log('✅ Create Goal successful');
    } else {
      console.error('❌ Create Goal failed:', await createGoalRes.text());
    }

    if (goalId) {
      const getGoalRes = await fetch(`${API_URL}/goals/${goalId}`);
      if (getGoalRes.ok) console.log('✅ Get Goal successful');
      else console.error('❌ Get Goal failed');

      const updateGoalRes = await fetch(`${API_URL}/goals/${goalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Updated Goal Title' }),
      });
      if (updateGoalRes.ok) console.log('✅ Update Goal successful');
      else console.error('❌ Update Goal failed');

      const deleteGoalRes = await fetch(`${API_URL}/goals/${goalId}`, {
        method: 'DELETE',
      });
      if (deleteGoalRes.ok) console.log('✅ Delete Goal successful');
      else console.error('❌ Delete Goal failed');
    }

    // Delete User (Cleanup)
    const deleteRes = await fetch(`${API_URL}/users/${newUserId}`, {
      method: 'DELETE',
    });
    if (deleteRes.ok) console.log('\n✅ Delete User (Cleanup) successful');
    else console.error('\n❌ Delete User failed');
  }

  console.log('\n--- 4. Testing Chat API (Gemini Integration) ---');
  if (user) {
    try {
      console.log('Sending message to chat...');
      const chatRes = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          message: 'How can I save more money?',
        }),
      });

      if (chatRes.ok) {
        const data = await chatRes.json();
        console.log('✅ Chat API response received successfully!');
        console.log(
          'Response preview:',
          data.response ? data.response.substring(0, 100) + '...' : 'No text',
        );
      } else {
        const err = await chatRes.text();
        console.error(`❌ Chat API failed with status ${chatRes.status}`);
        console.error('Error details:', err);
        if (chatRes.status === 500) {
          console.log(
            '⚠️  NOTE: This is expected if GEMINI_API_KEY is invalid or missing in .env',
          );
        }
      }
    } catch (e) {
      console.error('❌ Chat API request error:', e);
    }
  } else {
    console.log('Skipping Chat test because seeded user was not found.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
