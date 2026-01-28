import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Firestore } from 'firebase-admin/firestore';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@Inject('FIRESTORE') private firestore: Firestore) {}

  private get collection() {
    return this.firestore.collection('users');
  }

  async create(createUserDto: CreateUserDto) {
    const docRef = this.collection.doc();
    const userToCreate = {
      id: docRef.id,
      ...createUserDto,
      currentBalance: 0,
    };
    await docRef.set(userToCreate);
    return userToCreate;
  }

  async findAll() {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc) => doc.data());
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) throw new NotFoundException('User not found');
    return doc.data();
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) throw new NotFoundException('User not found');
    await docRef.update({ ...updateUserDto });
    const updated = await docRef.get();
    return updated.data();
  }

  async remove(id: string) {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();
    if (!doc.exists) throw new NotFoundException('User not found');
    await docRef.delete();
    return doc.data();
  }

  async findByEmail(email: string): Promise<User | null> {
    const snapshot = await this.collection
      .where('email', '==', email)
      .limit(1)
      .get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as User;
  }
}
