import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { Firestore } from 'firebase-admin/firestore';
import { TransactionType } from './enums/transaction-type.enum'; // We need to define this enum or import it if compatible

// Assuming TransactionType was imported from @prisma/client, we need to redefine it or use strings.
// Let's assume we create a local enum or use strings. For now I will redefine usage.

@Injectable()
export class TransactionsService {
  constructor(@Inject('FIRESTORE') private firestore: Firestore) {}

  private get collection() {
    return this.firestore.collection('transactions');
  }

  async create(createTransactionDto: CreateTransactionDto) {
    const { userId, amount, type } = createTransactionDto;

    return await this.firestore.runTransaction(async (t) => {
      const userRef = this.firestore.collection('users').doc(userId);
      const userDoc = await t.get(userRef);

      if (!userDoc.exists) throw new BadRequestException('User not found');
      const userData = userDoc.data();

      const newRef = this.collection.doc();
      const transactionData = {
        id: newRef.id,
        ...createTransactionDto,
        date: new Date().toISOString(), // Store as ISO string or Timestamp
      };

      const currentBalance = Number(userData?.currentBalance || 0);
      const newBalance =
        type === TransactionType.INCOME // Assuming string enum matches
          ? currentBalance + Number(amount)
          : currentBalance - Number(amount);

      t.set(newRef, transactionData);
      t.update(userRef, { currentBalance: newBalance });

      return transactionData;
    });
  }

  async findAll(userId: string) {
    const snapshot = await this.collection.where('userId', '==', userId).get();
    const transactions = snapshot.docs.map((doc) => doc.data());
    return transactions.sort((a, b) => {
      const dateA = new Date((a.date as string | number | Date) || 0).getTime();
      const dateB = new Date((b.date as string | number | Date) || 0).getTime();
      return dateB - dateA;
    });
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) throw new BadRequestException('Transaction not found');
    return doc.data();
  }

  async update(id: string, updateTransactionDto: UpdateTransactionDto) {
    return await this.firestore.runTransaction(async (t) => {
      const txRef = this.collection.doc(id);
      const txDoc = await t.get(txRef);
      if (!txDoc.exists) throw new BadRequestException('Transaction not found');

      const oldTransaction = txDoc.data() as CreateTransactionDto & {
        id: string;
      };
      if (!oldTransaction)
        throw new BadRequestException('Transaction data error');

      const userRef = this.firestore
        .collection('users')
        .doc(oldTransaction.userId);
      const userDoc = await t.get(userRef);
      if (!userDoc.exists) throw new BadRequestException('User not found');
      const userData = userDoc.data();

      // 1. Revert old transaction effect on balance
      let balanceAfterRevert = Number(userData?.currentBalance || 0);
      if (oldTransaction.type === TransactionType.INCOME) {
        balanceAfterRevert -= Number(oldTransaction.amount);
      } else {
        balanceAfterRevert += Number(oldTransaction.amount);
      }

      const newType = updateTransactionDto.type || oldTransaction.type;
      const newAmount =
        updateTransactionDto.amount !== undefined
          ? Number(updateTransactionDto.amount)
          : Number(oldTransaction.amount);

      let finalBalance = balanceAfterRevert;
      if (newType === TransactionType.INCOME) {
        finalBalance += newAmount;
      } else {
        finalBalance -= newAmount;
      }

      t.update(userRef, { currentBalance: finalBalance });
      t.update(txRef, { ...updateTransactionDto });

      return { ...oldTransaction, ...updateTransactionDto };
    });
  }

  async remove(id: string) {
    return await this.firestore.runTransaction(async (t) => {
      const txRef = this.collection.doc(id);
      const txDoc = await t.get(txRef);
      if (!txDoc.exists) throw new BadRequestException('Transaction not found');

      const transaction = txDoc.data();
      if (!transaction) throw new BadRequestException('Transaction data error');

      const userRef = this.firestore
        .collection('users')
        .doc(transaction.userId);
      const userDoc = await t.get(userRef); // Optional: check existence?

      if (userDoc.exists) {
        const userData = userDoc.data();
        let newBalance = Number(userData?.currentBalance || 0);
        if (transaction.type === TransactionType.INCOME) {
          newBalance -= Number(transaction.amount);
        } else {
          newBalance += Number(transaction.amount);
        }
        t.update(userRef, { currentBalance: newBalance });
      }

      t.delete(txRef);
      return transaction;
    });
  }
}
