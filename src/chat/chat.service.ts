import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Frequency, TransactionType } from '@prisma/client';

@Injectable()
export class ChatService {
  private genAI: GoogleGenerativeAI;

  constructor(private prisma: PrismaService) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not set');
    }
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async create(createChatDto: CreateChatDto) {
    const { userId, message } = createChatDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { transactions: true },
    });
    if (!user) throw new BadRequestException('User not found');

    const monthlyExpenses = user.transactions
      .filter(
        (t) =>
          t.frequency === Frequency.MONTHLY &&
          t.type === TransactionType.EXPENSE,
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const lastFivePunctualExpenses = user.transactions
      .filter(
        (t) =>
          t.frequency === Frequency.UNIQUE &&
          t.type === TransactionType.EXPENSE,
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    const prompt = `
You are a financial coach. Based on the user's data, provide personalized advice.

User's data:
- Current Balance: ${user.currentBalance}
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
      const response = await result.response;
      const text = response.text();

      return { response: text };
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw new BadRequestException(
        'Error communicating with AI service: ' + error.message,
      );
    }
  }
}
