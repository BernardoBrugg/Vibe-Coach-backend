
const admin = require('firebase-admin');
require('dotenv').config();

async function testConnection() {
  console.log('--- Testing Firestore Connection ---');
  console.log('Project ID:', process.env.FIREBASE_PROJECT_ID);

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined;

    if (!clientEmail || !privateKey) {
        throw new Error('Missing credentials in .env');
    }

    console.log('Initializing Firebase Admin...');
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId
    });

    const db = admin.firestore();
    console.log('Attempting to write to collection "test_connectivity"...');
    
    const docRef = db.collection('test_connectivity').doc('ping');
    await docRef.set({
        message: 'pong',
        timestamp: new Date().toISOString()
    });
    console.log('✅ Write successful!');

    const doc = await docRef.get();
    console.log('✅ Read successful:', doc.data());

    console.log('--- Connection Verified ---');

  } catch (error) {
    console.error('❌ Connection Failed:', error);
  }
}

testConnection();
