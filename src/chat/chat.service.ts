import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { CreateChatDto } from './dto/create-chat.dto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Firestore } from 'firebase-admin/firestore';
import { TransactionType } from '../transactions/enums/transaction-type.enum';
import { Frequency } from '../transactions/enums/frequency.enum';
import { CreateTransactionDto } from '../transactions/dto/create-transaction.dto';

@Injectable()
export class ChatService {
  private genAI: GoogleGenerativeAI;

  constructor(@Inject('FIRESTORE') private firestore: Firestore) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not set');
    }
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async create(createChatDto: CreateChatDto) {
    const { userId, message } = createChatDto;

    const userDoc = await this.firestore.collection('users').doc(userId).get();
    if (!userDoc.exists) throw new BadRequestException('User not found');
    const user = userDoc.data() as { currentBalance?: number };

    const transactionsSnapshot = await this.firestore
      .collection('transactions')
      .where('userId', '==', userId)
      .get();

    const transactions = transactionsSnapshot.docs.map((doc) => ({
      ...(doc.data() as CreateTransactionDto),
      id: doc.id,
    }));

    const monthlyExpenses = transactions
      .filter(
        (t) =>
          t.frequency === Frequency.MONTHLY &&
          t.type === TransactionType.EXPENSE,
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const lastFivePunctualExpenses = transactions
      .filter(
        (t) =>
          t.frequency === Frequency.UNIQUE &&
          t.type === TransactionType.EXPENSE,
      )
      .sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 5);

    const prompt = `
You are a financial coach. Based on the user's data, provide personalized advice.

User's data:
- Current Balance: ${user?.currentBalance || 0}
- Monthly Fixed Costs: ${monthlyExpenses}
- Last 5 one-time expenses: ${lastFivePunctualExpenses.map((t) => `${t.title}: ${t.amount}`).join(', ')}

User's message: ${message}

Respond in a friendly and helpful way.
    `;

    try {
      const model = this.genAI.getGenerativeModel({
        model: 'gemini-flash-latest',
      });
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      return { response: text };
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw new BadRequestException(
        'Error communicating with AI service: ' +
          (error instanceof Error ? error.message : String(error)),
      );
    }
  }
}
