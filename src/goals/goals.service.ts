import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';

@Injectable()
export class GoalsService {
  constructor(private prisma: PrismaService) {}

  async create(createGoalDto: CreateGoalDto) {
    return this.prisma.goal.create({
      data: createGoalDto,
    });
  }

  async findAll() {
    return this.prisma.goal.findMany();
  }

  async findOne(id: string) {
    const goal = await this.prisma.goal.findUnique({
      where: { id },
    });
    if (!goal) throw new NotFoundException('Goal not found');
    return goal;
  }

  async update(id: string, updateGoalDto: UpdateGoalDto) {
    const goal = await this.prisma.goal.findUnique({
      where: { id },
    });
    if (!goal) throw new NotFoundException('Goal not found');
    return this.prisma.goal.update({
      where: { id },
      data: updateGoalDto,
    });
  }

  async remove(id: string) {
    const goal = await this.prisma.goal.findUnique({
      where: { id },
    });
    if (!goal) throw new NotFoundException('Goal not found');
    return this.prisma.goal.delete({
      where: { id },
    });
  }
}
