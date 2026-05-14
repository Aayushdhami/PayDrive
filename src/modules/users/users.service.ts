import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/database.module';
import * as argon2 from 'argon2';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async create(data: { email: string; passwordHash: string; name?: string }) {
    return this.prisma.user.create({
      data,
    });
  }
}
