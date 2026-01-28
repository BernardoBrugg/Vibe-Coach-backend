import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { Firestore } from 'firebase-admin/firestore';

@Injectable()
export class GoalsService {
  constructor(@Inject('FIRESTORE') private firestore: Firestore) {}

  private get collection() {
    return this.firestore.collection('goals');
  }

  async create(createGoalDto: CreateGoalDto) {
    const docRef = this.collection.doc();
    const goal = {
      id: docRef.id,
      ...createGoalDto,
    };
    await docRef.set(goal);
    return goal;
  }

  async findAll() {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc) => doc.data());
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) throw new NotFoundException('Goal not found');
    return doc.data();
  }

  async update(id: string, updateGoalDto: UpdateGoalDto) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) throw new NotFoundException('Goal not found');

    await docRef.update({ ...updateGoalDto });
    const updated = await docRef.get();
    return updated.data();
  }

  async remove(id: string) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) throw new NotFoundException('Goal not found');
    await docRef.delete();
    return doc.data();
  }
}
