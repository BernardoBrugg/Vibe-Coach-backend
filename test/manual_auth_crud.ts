import axios from 'axios';

const API_URL = 'http://localhost:5010';

async function testAuthAndCrud() {
  console.log('--- Starting Verification Script ---');
  const timestamp = Date.now();
  const testUser = {
    email: `test_user_${timestamp}@example.com`,
    password: 'Password123!',
    name: 'Test User',
    monthlyIncome: 5000,
    fixedExpenses: 2000,
  };

  try {
    // 1. Register
    console.log(`\n1. Testing Registration for ${testUser.email}...`);
    const registerRes = await axios.post(`${API_URL}/auth/register`, testUser);
    if (!registerRes.data.token) throw new Error('Registration failed: No token received');
    console.log('✅ Registration successful.');

    // 2. Login
    console.log('\n2. Testing Login...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password,
    });
    if (!loginRes.data.token) throw new Error('Login failed: No token received');
    const token = loginRes.data.token;
    console.log('✅ Login successful. Token received.');

    const headers = { Authorization: `Bearer ${token}` };

    // 3. Create Goal (CRUD - Create)
    console.log('\n3. Testing Create Goal...');
    const goalData = {
      title: 'Test Goal',
      targetAmount: 1000,
      deadline: new Date().toISOString(),
      category: 'Savings',
    };
    const createGoalRes = await axios.post(`${API_URL}/goals`, goalData, { headers });
    const goalId = createGoalRes.data.id;
    if (!goalId) throw new Error('Create Goal failed: No ID received');
    console.log(`✅ Goal created with ID: ${goalId}`);

    // 4. Get Goals (CRUD - Read)
    console.log('\n4. Testing Get Goals...');
    const getGoalsRes = await axios.get(`${API_URL}/goals`, { headers });
    const foundGoal = getGoalsRes.data.find((g: any) => g.id === goalId);
    if (!foundGoal) throw new Error('Get Goals failed: Created goal not found');
    console.log('✅ Created goal found in list.');

    // 5. Update Goal (CRUD - Update)
    console.log('\n5. Testing Update Goal...');
    await axios.patch(`${API_URL}/goals/${goalId}`, { targetAmount: 1500 }, { headers });
    const updatedGoalRes = await axios.get(`${API_URL}/goals/${goalId}`, { headers });
    if (updatedGoalRes.data.targetAmount !== 1500) throw new Error('Update Goal failed: Amount mismatch');
    console.log('✅ Goal updated successfully.');

    // 6. Delete Goal (CRUD - Delete)
    console.log('\n6. Testing Delete Goal...');
    await axios.delete(`${API_URL}/goals/${goalId}`, { headers });
    try {
        await axios.get(`${API_URL}/goals/${goalId}`, { headers });
        throw new Error('Delete Goal failed: Goal still exists');
    } catch (e: any) {
        if (e.response && e.response.status === 404) {
            console.log('✅ Goal deleted successfully (404 as expected).');
        } else {
            throw e;
        }
    }

    // 7. Delete User (Cleanup)
    console.log('\n7. Testing Delete User (Cleanup)...');
    // Assuming there is a delete user endpoint, or we just trust the cleanup is fine.
    // The requirement was to test CRUD. We tested CRUD on Goals.
    // Let's see if we can delete the user to keep the DB clean.
    // Checking UsersController... usually it's DELETE /users/:id
    const userId = loginRes.data.user.id;
    await axios.delete(`${API_URL}/users/${userId}`, { headers });
    console.log('✅ User deleted successfully.');

    console.log('\n--- ALL TESTS PASSED SUCCESSFULLY! ---');

  } catch (error: any) {
    console.error('\n❌ TEST FAILED');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

testAuthAndCrud();
