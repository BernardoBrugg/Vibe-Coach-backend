import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
  // Note: listModels is not directly on genAI instance in some versions, 
  // but usually accessed via a ModelManager or similar if available, 
  // or we just try a simple generation to test.
  // However, the SDK usually doesn't expose listModels directly in the main class in older versions.
  // Let's check if we can just try a known working model like 'gemini-pro'.
  
  // Actually, let's try to use the model that is most likely to exist: 'gemini-pro'
  console.log('Testing gemini-pro...');
  try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent('Hello');
      console.log('gemini-pro works!');
  } catch (e) {
      console.log('gemini-pro failed:', e.message);
  }

  console.log('Testing gemini-1.5-flash...');
  try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent('Hello');
      console.log('gemini-1.5-flash works!');
  } catch (e) {
      console.log('gemini-1.5-flash failed:', e.message);
  }

  console.log('Testing gemini-2.0-flash...');
  try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent('Hello');
      console.log('gemini-2.0-flash works!');
  } catch (e) {
      console.log('gemini-2.0-flash failed:', e.message);
  }

  console.log('Testing gemini-flash-latest...');
  try {
      const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
      const result = await model.generateContent('Hello');
      console.log('gemini-flash-latest works!');
  } catch (e) {
      console.log('gemini-flash-latest failed:', e.message);
  }
}

main();