import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDailyTicketTotals1003 implements MigrationInterface {
  name = 'AddDailyTicketTotals1003';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Running total of tickets earned today, across videos and login bonuses.
    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "ticketsEarnedToday" NUMERIC(10, 2) NOT NULL DEFAULT 0
    `);

    // Day the total above belongs to. Separate from lastVideoWatchDate and
    // lastLoginDate, which each only move for their own source.
    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "ticketsEarnedDate" TIMESTAMP NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ticketsEarnedDate"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ticketsEarnedToday"`);
  }
}
