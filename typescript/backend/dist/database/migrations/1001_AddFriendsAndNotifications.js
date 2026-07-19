"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddFriendsAndNotifications1001 = void 0;
class AddFriendsAndNotifications1001 {
    constructor() {
        this.name = 'AddFriendsAndNotifications1001';
    }
    async up(queryRunner) {
        // Create Friends table
        await queryRunner.query(`
      CREATE TABLE "friends" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "friendId" INTEGER NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id"),
        FOREIGN KEY ("friendId") REFERENCES "users"("id"),
        UNIQUE ("userId", "friendId")
      )
    `);
        // Create NotificationPreferences table
        await queryRunner.query(`
      CREATE TABLE "notification_preferences" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL UNIQUE,
        "lotteryDrawStarting" BOOLEAN NOT NULL DEFAULT true,
        "lotteryWinner" BOOLEAN NOT NULL DEFAULT true,
        "accountWithdrawalApproved" BOOLEAN NOT NULL DEFAULT true,
        "accountWithdrawalCompleted" BOOLEAN NOT NULL DEFAULT true,
        "accountWithdrawalFailed" BOOLEAN NOT NULL DEFAULT true,
        "socialFriendWon" BOOLEAN NOT NULL DEFAULT true,
        "socialPositionChanged" BOOLEAN NOT NULL DEFAULT true,
        "promotions" BOOLEAN NOT NULL DEFAULT true,
        "systemAlerts" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create Wallets table
        await queryRunner.query(`
      CREATE TABLE "wallets" (
        "userId" INTEGER NOT NULL PRIMARY KEY,
        "balance" NUMERIC(10, 2) NOT NULL DEFAULT '0',
        "pending" NUMERIC(10, 2) NOT NULL DEFAULT '0',
        "withdrawn" NUMERIC(10, 2) NOT NULL DEFAULT '0',
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create PaymentMethods table
        await queryRunner.query(`
      CREATE TABLE "payment_methods" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "type" VARCHAR NOT NULL CHECK ("type" IN ('PAYPAL', 'STRIPE')),
        "identifier" VARCHAR NOT NULL,
        "displayName" VARCHAR NOT NULL,
        "isDefault" BOOLEAN NOT NULL DEFAULT false,
        "feePercentage" NUMERIC(5, 2) NOT NULL,
        "status" VARCHAR NOT NULL DEFAULT 'VERIFICATION_PENDING' CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'VERIFICATION_PENDING')),
        "verifiedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create Withdrawals table
        await queryRunner.query(`
      CREATE TABLE "withdrawals" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "paymentMethodId" INTEGER NOT NULL,
        "amount" NUMERIC(10, 2) NOT NULL,
        "feePercentage" NUMERIC(5, 2) NOT NULL,
        "feeAmount" NUMERIC(10, 2) NOT NULL,
        "netAmount" NUMERIC(10, 2) NOT NULL,
        "status" VARCHAR NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'APPROVED', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED')),
        "paymentType" VARCHAR NOT NULL CHECK ("paymentType" IN ('PAYPAL', 'STRIPE')),
        "stripeTransferId" VARCHAR,
        "paypalTransactionId" VARCHAR,
        "requestedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "approvedAt" TIMESTAMP,
        "processedAt" TIMESTAMP,
        "completedAt" TIMESTAMP,
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id"),
        FOREIGN KEY ("paymentMethodId") REFERENCES "payment_methods"("id")
      )
    `);
        // Create Transactions table
        await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id" SERIAL NOT NULL,
        "userId" INTEGER NOT NULL,
        "type" VARCHAR NOT NULL CHECK ("type" IN ('DRAW_WIN', 'WITHDRAWAL', 'WITHDRAWAL_FEE', 'LOGIN_BONUS')),
        "amount" NUMERIC(10, 2) NOT NULL,
        "balanceBefore" NUMERIC(10, 2) NOT NULL,
        "balanceAfter" NUMERIC(10, 2) NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        PRIMARY KEY ("id"),
        FOREIGN KEY ("userId") REFERENCES "users"("id")
      )
    `);
        // Create indices
        await queryRunner.query(`CREATE INDEX "IDX_friends_user" ON "friends" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_friends_friend" ON "friends" ("friendId")`);
        await queryRunner.query(`CREATE INDEX "IDX_payment_methods_user" ON "payment_methods" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_withdrawals_user" ON "withdrawals" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_withdrawals_status" ON "withdrawals" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_transactions_user" ON "transactions" ("userId")`);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('transactions');
        await queryRunner.dropTable('withdrawals');
        await queryRunner.dropTable('payment_methods');
        await queryRunner.dropTable('wallets');
        await queryRunner.dropTable('notification_preferences');
        await queryRunner.dropTable('friends');
    }
}
exports.AddFriendsAndNotifications1001 = AddFriendsAndNotifications1001;
//# sourceMappingURL=1001_AddFriendsAndNotifications.js.map