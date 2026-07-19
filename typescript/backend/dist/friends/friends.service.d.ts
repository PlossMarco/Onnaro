import { Repository } from 'typeorm';
import { Friend } from '../entities/friend.entity';
import { User } from '../entities/user.entity';
export declare class FriendsService {
    private friendRepository;
    private userRepository;
    constructor(friendRepository: Repository<Friend>, userRepository: Repository<User>);
    follow(userId: number, friendId: number): Promise<Friend>;
    unfollow(userId: number, friendId: number): Promise<void>;
    getFriends(userId: number): Promise<User[]>;
    isFriend(userId: number, friendId: number): Promise<boolean>;
    getFriendIds(userId: number): Promise<number[]>;
}
//# sourceMappingURL=friends.service.d.ts.map