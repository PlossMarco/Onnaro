import { Controller, Get, Post, UseGuards, Req, Body, BadRequestException } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { ReferralsService } from './referrals.service';

interface AuthRequest extends Request {
  user?: { id: number; email: string };
}

@Controller('api/referrals')
@UseGuards(JwtGuard)
export class ReferralsController {
  constructor(private referralsService: ReferralsService) {}

  /**
   * Get or generate referral code for current user
   */
  @Get('code')
  async getReferralCode(@Req() req: AuthRequest) {
    const code = await this.referralsService.generateReferralCode(req.user.id);
    return { referralCode: code };
  }

  /**
   * Get full referral info (code, link, stats)
   */
  @Get('info')
  async getReferralInfo(@Req() req: AuthRequest) {
    return this.referralsService.getReferralInfo(req.user.id);
  }

  /**
   * Track referral activity (session time, ads watched)
   * Called by frontend periodically or at session end
   */
  @Post('track-activity')
  async trackActivity(
    @Req() req: AuthRequest,
    @Body() body: { sessionMinutes: number; adsWatched: number },
  ) {
    if (body.sessionMinutes < 0 || body.adsWatched < 0) {
      throw new BadRequestException('Invalid activity data');
    }

    await this.referralsService.trackReferralActivity(
      req.user.id,
      body.sessionMinutes,
      body.adsWatched,
    );

    return { success: true };
  }

  /**
   * Get rewards status for current user
   */
  @Get('rewards')
  async getRewardsStatus(@Req() req: AuthRequest) {
    return this.referralsService.getReferralInfo(req.user.id);
  }
}
