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

    // Validation
    if (!potId || stake < 1 || stake > 5) {
      await this.auditService.logEvent(
        'STAKE',
        userId,
        `failed - invalid stake amount: ${stake}`,
      );
      throw new Error('Invalid stake amount (1-5 allowed)');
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

    // Check for existing stake
    const existingStake = await this.participationsRepository.findOne({
      where: { userId, potId },
    });
    if (existingStake) {
      await this.auditService.logEvent(
        'STAKE',
        userId,
        `failed - already staked on this pot`,
      );
      throw new Error('Already staked on this pot');
    }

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

    const participation = this.participationsRepository.create({
      userId,
      potId,
      stake,
    });
    const saved = await this.participationsRepository.save(participation);

    // Log
    await this.auditService.logEvent(
      'STAKE',
      userId,
      `success - pot_id: ${potId}, stake: ${stake}`,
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
