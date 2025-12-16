import { PrismaClient, TransactionType, Frequency } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.deleteMany({ where: { email: 'john.doe@example.com' } });
  await prisma.transaction.deleteMany();
  await prisma.goal.deleteMany();

  const user = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      name: 'John Doe',
      monthlyIncome: 5000,
      fixedExpenses: 1500,
      currentBalance: 2000,
    },
  });

  await prisma.transaction.createMany({
    data: [
      {
        title: 'Salary',
        amount: 5000,
        category: 'Income',
        type: TransactionType.INCOME,
        frequency: Frequency.MONTHLY,
        userId: user.id,
      },
      {
        title: 'Rent',
        amount: 1000,
        category: 'Housing',
        type: TransactionType.EXPENSE,
        frequency: Frequency.MONTHLY,
        userId: user.id,
      },
      {
        title: 'Groceries',
        amount: 300,
        category: 'Food',
        type: TransactionType.EXPENSE,
        frequency: Frequency.UNIQUE,
        userId: user.id,
      },
      {
        title: 'Coffee',
        amount: 5,
        category: 'Food',
        type: TransactionType.EXPENSE,
        frequency: Frequency.UNIQUE,
        userId: user.id,
      },
      {
        title: 'Gym Membership',
        amount: 50,
        category: 'Health',
        type: TransactionType.EXPENSE,
        frequency: Frequency.MONTHLY,
        userId: user.id,
      },
      {
        title: 'Freelance Payment',
        amount: 800,
        category: 'Income',
        type: TransactionType.INCOME,
        frequency: Frequency.UNIQUE,
        userId: user.id,
      },
    ],
  });

  await prisma.goal.create({
    data: {
      title: 'Buy a new laptop',
      targetAmount: 1500,
      userId: user.id,
    },
  });

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
