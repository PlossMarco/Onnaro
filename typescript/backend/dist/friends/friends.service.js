"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const friend_entity_1 = require("../entities/friend.entity");
const user_entity_1 = require("../entities/user.entity");
let FriendsService = class FriendsService {
    constructor(friendRepository, userRepository) {
        this.friendRepository = friendRepository;
        this.userRepository = userRepository;
    }
    async follow(userId, friendId) {
        // Validate both users exist
        if (userId === friendId) {
            throw new common_1.BadRequestException('Cannot follow yourself');
        }
        const userExists = await this.userRepository.findOne({ where: { id: userId } });
        if (!userExists) {
            throw new common_1.NotFoundException('User not found');
        }
        const friendExists = await this.userRepository.findOne({ where: { id: friendId } });
        if (!friendExists) {
            throw new common_1.NotFoundException('Friend user not found');
        }
        // Check if already friends
        const existingFriend = await this.friendRepository.findOne({
            where: { userId, friendId },
        });
        if (existingFriend) {
            throw new common_1.BadRequestException('Already following this user');
        }
        const friend = this.friendRepository.create({
            userId,
            friendId,
        });
        return this.friendRepository.save(friend);
    }
    async unfollow(userId, friendId) {
        const result = await this.friendRepository.delete({
            userId,
            friendId,
        });
        if (result.affected === 0) {
            throw new common_1.NotFoundException('Friendship not found');
        }
    }
    async getFriends(userId) {
        const friends = await this.friendRepository
            .createQueryBuilder('f')
            .leftJoinAndSelect('f.friend', 'friendUser')
            .where('f.userId = :userId', { userId })
            .orderBy('f.createdAt', 'DESC')
            .getMany();
        return friends.map((f) => f.friend);
    }
    async isFriend(userId, friendId) {
        const friend = await this.friendRepository.findOne({
            where: { userId, friendId },
        });
        return !!friend;
    }
    async getFriendIds(userId) {
        const friends = await this.friendRepository.find({
            where: { userId },
            select: ['friendId'],
        });
        return friends.map((f) => f.friendId);
    }
};
exports.FriendsService = FriendsService;
exports.FriendsService = FriendsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(friend_entity_1.Friend)),
    __param(1, (0, typeorm_2.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        typeorm_1.Repository])
], FriendsService);
//# sourceMappingURL=friends.service.js.map