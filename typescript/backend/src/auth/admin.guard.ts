import { ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtGuard } from './jwt.guard';
import { User } from '../entities/user.entity';

/**
 * Authenticates like JwtGuard, then demands the account be an administrator.
 *
 * The flag is read from the database on every request rather than from the
 * token. Tokens live for 24 hours, so a token-carried flag would keep working
 * for a day after the rights were withdrawn — long enough to matter when the
 * reason for withdrawing them was abuse.
 *
 * Deactivated accounts are refused even when they carry the flag.
 */
@Injectable()
export class AdminGuard extends JwtGuard {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Rejects on its own with 401 if the token is missing or invalid.
    const authenticated = (await super.canActivate(context)) as boolean;
    if (!authenticated) {
      return false;
    }

    const request = context.switchToHttp().getRequest();
    const userId: number | undefined = request.user?.id;

    const user = userId
      ? await this.users.findOne({ where: { id: userId } })
      : null;

    if (!user?.isAdmin || !user.active) {
      throw new ForbiddenException('Administrator access required');
    }

    return true;
  }
}
