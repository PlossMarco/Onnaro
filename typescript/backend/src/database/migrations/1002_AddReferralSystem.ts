import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReferralSystem1002 implements MigrationInterface {
  name = 'AddReferralSystem1002';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Add referral columns to users table
    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "referralCode" VARCHAR(10) UNIQUE NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "referredByUserId" INTEGER NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "referralCompletedAt" TIMESTAMP NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "totalReferrals" INTEGER NOT NULL DEFAULT 0
    `);

    // Add foreign key for referredByUserId
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD CONSTRAINT "FK_users_referredByUserId"
      FOREIGN KEY ("referredByUserId") REFERENCES "users"("id")
    `);

    // Create ReferralRewards table (with 60/40 revenue split)
    await queryRunner.query(`
      CREATE TABLE "referral_rewards" (
        "id" SERIAL NOT NULL,
        "referrerId" INTEGER NOT NULL,
        "referredUserId" INTEGER NOT NULL,
        "status" VARCHAR NOT NULL DEFAULT 'PENDING',
        "sessionMinutes" INTEGER NOT NULL DEFAULT 0,
        "adsWatched" INTEGER NOT NULL DEFAULT 0,
        "revenueGenerated" NUMERIC(10, 4) NOT NULL DEFAULT 0,
        "rewardValue" NUMERIC(10, 4) NOT NULL DEFAULT 0,
        "rewardTickets" NUMERIC(10, 2) NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "eligibleAt" TIMESTAMP NULL,
        "completedAt" TIMESTAMP NULL,
        PRIMARY KEY ("id"),
        FOREIGN KEY ("referrerId") REFERENCES "users"("id"),
        FOREIGN KEY ("referredUserId") REFERENCES "users"("id")
      )
    `);

    // Add index for faster lookups
    await queryRunner.query(`
      CREATE INDEX "IDX_referral_rewards_referrer" ON "referral_rewards"("referrerId")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_referral_rewards_referred" ON "referral_rewards"("referredUserId")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_referral_rewards_status" ON "referral_rewards"("status")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_referral_rewards_status"`);
    await queryRunner.query(`DROP INDEX "IDX_referral_rewards_referred"`);
    await queryRunner.query(`DROP INDEX "IDX_referral_rewards_referrer"`);

    // Drop referral_rewards table
    await queryRunner.query(`DROP TABLE "referral_rewards"`);

    // Drop foreign key
    await queryRunner.query(`
      ALTER TABLE "users" DROP CONSTRAINT "FK_users_referredByUserId"
    `);

    // Drop columns from users
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "totalReferrals"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "referralCompletedAt"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "referredByUserId"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "referralCode"`);
  }
}
