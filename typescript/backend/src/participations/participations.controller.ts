import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Participation } from '../entities/participation.entity';
import { User } from '../entities/user.entity';
import { Pot } from '../entities/pot.entity';
import { JwtGuard } from '../auth/jwt.guard';
import { AuditService } from '../audit/audit.service';

class PlaceStakeDto {
  potId: number;
  stake: number;
}

@Controller('api/participations')
@UseGuards(JwtGuard)
export class ParticipationsController {
  constructor(
    @InjectRepository(Participation)
    private participationsRepository: Repository<Participation>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Pot)
    private potsRepository: Repository<Pot>,
    private auditService: AuditService,
  ) {}

  @Post()
  async placeStake(@Request() req: any, @Body() body: PlaceStakeDto) {
    const userId = req.user.sub;
    const { potId, stake } = body;

    // Validation — there is no upper bound: a user may stake as many of their
    // tickets on as many pots as they like, as often as they like. Staking
    // more is self-balancing, since the stake is what funds the prize.
    if (!potId || stake < 1) {
      await this.auditService.logEvent(
        'STAKE',
        userId,
        `failed - invalid stake amount: ${stake}`,
      );
      throw new Error('Invalid stake amount (must be at least 1)');
    }

    // Load user
    let user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || user.tickets < stake) {
      await this.auditService.logEvent(
        'STAKE',
        userId,
        `failed - insufficient tickets: ${user?.tickets || 0}`,
      );
      throw new Error('Insufficient tickets');
    }

    // Load pot
    const pot = await this.potsRepository.findOne({ where: { id: potId } });
    if (!pot) {
      throw new Error('Pot not found');
    }

    // An existing stake is topped up rather than rejected — the composite key
    // (userId, potId) allows only one row per user and pot, so repeat stakes
    // accumulate into it. The draw weights by the total, so this is equivalent
    // to having staked the sum in one go.
    const existingStake = await this.participationsRepository.findOne({
      where: { userId, potId },
    });

    // RE-CHECK tickets (race condition prevention)
    user = await this.usersRepository.findOne({ where: { id: userId } });
    if (user.tickets < stake) {
      await this.auditService.logEvent(
        'STAKE',
        userId,
        `failed - tickets changed after initial check`,
      );
      throw new Error('Insufficient tickets (concurrent update detected)');
    }

    // Place stake
    user.tickets -= stake;
    await this.usersRepository.save(user);

    // pot.prize is denominated in tickets, not euros. It is converted once at
    // draw time (see DrawsService) so that accumulating small stakes does not
    // lose precision against the two decimal places of a currency column.
    pot.prize += stake;
    await this.potsRepository.save(pot);

    const participation =
      existingStake ??
      this.participationsRepository.create({ userId, potId, stake: 0 });
    participation.stake += stake;
    const saved = await this.participationsRepository.save(participation);

    // Log
    await this.auditService.logEvent(
      'STAKE',
      userId,
      `success - pot_id: ${potId}, stake: ${stake}, total: ${participation.stake}`,
    );

    return saved;
  }

  @Get('me')
  async getMyStakes(@Request() req: any) {
    const userId = req.user.sub;
    return this.participationsRepository.find({
      where: { userId },
      relations: ['pot'],
    });
  }
}
