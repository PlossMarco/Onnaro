import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DrawsService } from './draws.service';
import { JwtGuard } from '../auth/jwt.guard';

@Controller('api/draws')
@UseGuards(JwtGuard)
export class DrawsController {
  constructor(private drawsService: DrawsService) {}

  @Get()
  async getLatestDraws(@Query('limit') limit: string = '5') {
    return this.drawsService.getLastDraws(parseInt(limit) || 5);
  }
}
