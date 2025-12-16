import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionType } from '@prisma/client';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async create(createTransactionDto: CreateTransactionDto) {
    const { userId, amount, type } = createTransactionDto;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    return await this.prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: createTransactionDto,
      });

      const newBalance =
        type === TransactionType.INCOME
          ? Number(user.currentBalance) + Number(amount)
          : Number(user.currentBalance) - Number(amount);

      await tx.user.update({
        where: { id: userId },
        data: { currentBalance: newBalance },
      });

      return transaction;
    });
  }

  async findAll(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
    });
    if (!transaction) throw new BadRequestException('Transaction not found');
    return transaction;
  }

  async update(id: string, updateTransactionDto: any) {
    // Note: For a real financial app, updating amount/type requires complex balance recalculation.
    // Here we implement a safe update: we revert the old transaction's effect and apply the new one.

    return await this.prisma.$transaction(async (tx) => {
      const oldTransaction = await tx.transaction.findUnique({ where: { id } });
      if (!oldTransaction)
        throw new BadRequestException('Transaction not found');

      const user = await tx.user.findUnique({
        where: { id: oldTransaction.userId },
      });
      if (!user) throw new BadRequestException('User not found');

      // 1. Revert old transaction effect on balance
      let balanceAfterRevert = Number(user.currentBalance);
      if (oldTransaction.type === TransactionType.INCOME) {
        balanceAfterRevert -= Number(oldTransaction.amount);
      } else {
        balanceAfterRevert += Number(oldTransaction.amount);
      }

      // 2. Prepare new data (merge old with updates)
      const newType = updateTransactionDto.type || oldTransaction.type;
      const newAmount =
        updateTransactionDto.amount !== undefined
          ? Number(updateTransactionDto.amount)
          : Number(oldTransaction.amount);

      // 3. Apply new transaction effect
      let finalBalance = balanceAfterRevert;
      if (newType === TransactionType.INCOME) {
        finalBalance += newAmount;
      } else {
        finalBalance -= newAmount;
      }

      // 4. Update User and Transaction
      await tx.user.update({
        where: { id: user.id },
        data: { currentBalance: finalBalance },
      });

      return tx.transaction.update({
        where: { id },
        data: updateTransactionDto,
      });
    });
  }

  async remove(id: string) {
    return await this.prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.findUnique({ where: { id } });
      if (!transaction) throw new BadRequestException('Transaction not found');

      const user = await tx.user.findUnique({
        where: { id: transaction.userId },
      });
      if (user) {
        let newBalance = Number(user.currentBalance);
        if (transaction.type === TransactionType.INCOME) {
          newBalance -= Number(transaction.amount);
        } else {
          newBalance += Number(transaction.amount);
        }

        await tx.user.update({
          where: { id: user.id },
          data: { currentBalance: newBalance },
        });
      }

      return tx.transaction.delete({ where: { id } });
    });
  }
}
