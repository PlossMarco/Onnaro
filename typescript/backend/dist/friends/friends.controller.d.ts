import { FriendsService } from './friends.service';
import { User } from '../entities/user.entity';
export declare class FriendsController {
    private friendsService;
    constructor(friendsService: FriendsService);
    follow(req: any, friendId: number): Promise<any>;
    unfollow(req: any, friendId: number): Promise<any>;
    getFriends(req: any): Promise<User[]>;
    isFriend(req: any, friendId: number): Promise<any>;
}
//# sourceMappingURL=friends.controller.d.ts.map