"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateInitialSchema1000 = void 0;
class CreateInitialSchema1000 {
    constructor() {
        this.name = 'CreateInitialSchema1000';
    }
    async up(queryRunner) {
        // Create Users table
        await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL NOT NULL,
        "name" VARCHAR(50) NOT NULL UNIQUE,
        "email" VARCHAR NOT NULL UNIQUE,
        "password" VARCHAR NOT NULL,
        "tickets" NUMERIC(10, 2) NOT NULL DEFAULT '0',
        "active" BOOLEAN NOT NULL DEFAULT true,
        "consecutiveLoginDays" INTEGER NOT NULL DEFAULT '0',
        "lastLoginDate" TIMESTAMP,
        "videoStreakCount" INTEGER NOT NULL DEFAULT '0',
        "lastVideoWatchDate" TIMESTAMP,
        "resetCode" VARCHAR,
        "resetCodeExpiry" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id")
      )
    `);
        // Create Pots table
        await queryRunner.query(`
      CREATE TABLE "pots" (
        "id" SERIAL NOT NULL,
        "name" VARCHAR(50) NOT NULL,
        "prize" NUMERIC(10, 2) NOT NULL DEFAULT '0',
        "payout" TIMESTAMP NOT NULL,
        "runtime" VARCHAR NOT NULL CHECK ("runtime" IN ('TAG', 'WOCHE', 'MONAT', 'JAHR')),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id")
      )
    `);
        // Create Draws table
        await queryRunner.query(`
      CREATE TABLE "draws" (
        "id" SERIAL NOT NULL,
        "potId" INTEGER NOT NULL,
        "userId" INTEGER NOT NULL,
        "payout" NUMERIC(10, 2) NOT NULL,
        "drawing" TIMESTAMP NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("potId") REFERENCES "pots"("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create Participations table
        await queryRunner.query(`
      CREATE TABLE "participations" (
        "userId" INTEGER NOT NULL,
        "potId" INTEGER NOT NULL,
        "stake" NUMERIC(10, 2) NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("userId", "potId"),
        FOREIGN KEY ("userId") REFERENCES "users"("id"),
        FOREIGN KEY ("potId") REFERENCES "pots"("id")
      )
    `);
        // Create AuditLogs table
        await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" SERIAL NOT NULL,
        "eventType" VARCHAR(50) NOT NULL,
        "userId" INTEGER,
        "details" TEXT NOT NULL,
        "source" VARCHAR NOT NULL DEFAULT 'UI',
        "timestamp" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create indices
        await queryRunner.query(`CREATE INDEX "IDX_audit_event_type" ON "audit_logs" ("eventType")`);
        await queryRunner.query(`CREATE INDEX "IDX_audit_user_id" ON "audit_logs" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_draws_pot" ON "draws" ("potId")`);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('audit_logs');
        await queryRunner.dropTable('participations');
        await queryRunner.dropTable('draws');
        await queryRunner.dropTable('pots');
        await queryRunner.dropTable('users');
    }
}
exports.CreateInitialSchema1000 = CreateInitialSchema1000;
//# sourceMappingURL=1000_CreateInitialSchema.js.map