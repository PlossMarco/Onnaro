import { Controller, Post, Delete, Get, Param, UseGuards, Req, HttpCode } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { JwtGuard } from '../auth/jwt.guard';
import { User } from '../entities/user.entity';

@Controller('api/friends')
@UseGuards(JwtGuard)
export class FriendsController {
  constructor(private friendsService: FriendsService) {}

  @Post(':friendId/follow')
  async follow(@Req() req: any, @Param('friendId') friendId: number): Promise<any> {
    await this.friendsService.follow(req.user.id, friendId);
    return { success: true, message: 'Friend added' };
  }

  @Delete(':friendId/unfollow')
  @HttpCode(200)
  async unfollow(@Req() req: any, @Param('friendId') friendId: number): Promise<any> {
    await this.friendsService.unfollow(req.user.id, friendId);
    return { success: true, message: 'Friend removed' };
  }

  @Get()
  async getFriends(@Req() req: any): Promise<User[]> {
    return this.friendsService.getFriends(req.user.id);
  }

  @Get(':friendId/is-friend')
  async isFriend(@Req() req: any, @Param('friendId') friendId: number): Promise<any> {
    const isFriend = await this.friendsService.isFriend(req.user.id, friendId);
    return { isFriend };
  }
}
