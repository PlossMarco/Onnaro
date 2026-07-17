import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Pot } from '../entities/pot.entity';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('api/pots')
@UseGuards(JwtGuard)
export class PotsController {
  constructor(
    @InjectRepository(Pot)
    private potsRepository: Repository<Pot>,
  ) {}

  @Get()
  async getAllPots(): Promise<Pot[]> {
    return this.potsRepository.find({
      order: { runtime: 'ASC' },
    });
  }

  @Get(':id')
  async getPot(@Param('id') id: number): Promise<Pot> {
    const pot = await this.potsRepository.findOne({ where: { id } });
    if (!pot) {
      throw new Error('Pot not found');
    }
    return pot;
  }
}
