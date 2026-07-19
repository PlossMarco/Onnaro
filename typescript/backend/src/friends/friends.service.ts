import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Friend } from '../entities/friend.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class FriendsService {
  constructor(
    @InjectRepository(Friend)
    private friendRepository: Repository<Friend>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async follow(userId: number, friendId: number): Promise<Friend> {
    // Validate both users exist
    if (userId === friendId) {
      throw new BadRequestException('Cannot follow yourself');
    }

    const userExists = await this.userRepository.findOne({ where: { id: userId } });
    if (!userExists) {
      throw new NotFoundException('User not found');
    }

    const friendExists = await this.userRepository.findOne({ where: { id: friendId } });
    if (!friendExists) {
      throw new NotFoundException('Friend user not found');
    }

    // Check if already friends
    const existingFriend = await this.friendRepository.findOne({
      where: { userId, friendId },
    });

    if (existingFriend) {
      throw new BadRequestException('Already following this user');
    }

    const friend = this.friendRepository.create({
      userId,
      friendId,
    });

    return this.friendRepository.save(friend);
  }

  async unfollow(userId: number, friendId: number): Promise<void> {
    const result = await this.friendRepository.delete({
      userId,
      friendId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Friendship not found');
    }
  }

  async getFriends(userId: number): Promise<User[]> {
    const friends = await this.friendRepository
      .createQueryBuilder('f')
      .leftJoinAndSelect('f.friend', 'friendUser')
      .where('f.userId = :userId', { userId })
      .orderBy('f.createdAt', 'DESC')
      .getMany();

    return friends.map((f) => f.friend);
  }

  async isFriend(userId: number, friendId: number): Promise<boolean> {
    const friend = await this.friendRepository.findOne({
      where: { userId, friendId },
    });
    return !!friend;
  }

  async getFriendIds(userId: number): Promise<number[]> {
    const friends = await this.friendRepository.find({
      where: { userId },
      select: ['friendId'],
    });
    return friends.map((f) => f.friendId);
  }
}
