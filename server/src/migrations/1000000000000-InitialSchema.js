const { MigrationInterface, QueryRunner } = require("typeorm");

class InitialSchema1000000000000 {
  name = "InitialSchema1000000000000";

  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "email" character varying NOT NULL UNIQUE,
        "password" character varying NOT NULL,
        "role" character varying NOT NULL DEFAULT 'user',
        "balance" numeric(10,2) NOT NULL DEFAULT 0
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."incomes_type_enum" AS ENUM('regular', 'one-time', 'passive')
    `);

    await queryRunner.query(`
      CREATE TABLE "incomes" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "amount" numeric(10,2) NOT NULL,
        "receivedDate" date NOT NULL,
        "type" "public"."incomes_type_enum" NOT NULL DEFAULT 'regular',
        "earnedId" integer,
        CONSTRAINT "FK_incomes_user" FOREIGN KEY ("earnedId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."expenses_type_enum" AS ENUM('groceries', 'entertainment', 'utilities', 'transportation', 'medical', 'education', 'other')
    `);

    await queryRunner.query(`
      CREATE TABLE "expenses" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "amount" numeric(10,2) NOT NULL,
        "type" "public"."expenses_type_enum" NOT NULL,
        "expenseDate" date NOT NULL,
        "spentById" integer,
        CONSTRAINT "FK_expenses_user" FOREIGN KEY ("spentById") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "savings" (
        "id" SERIAL PRIMARY KEY,
        "name" character varying NOT NULL,
        "targetAmount" numeric(10,2) NOT NULL,
        "deadline" date NOT NULL,
        "savedById" integer,
        CONSTRAINT "FK_savings_user" FOREIGN KEY ("savedById") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_incomes_earnedId" ON "incomes" ("earnedId")`);
    await queryRunner.query(`CREATE INDEX "IDX_incomes_receivedDate" ON "incomes" ("receivedDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_expenses_spentById" ON "expenses" ("spentById")`);
    await queryRunner.query(`CREATE INDEX "IDX_expenses_expenseDate" ON "expenses" ("expenseDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_savings_savedById" ON "savings" ("savedById")`);
  }

  async down(queryRunner) {
    await queryRunner.query(`DROP INDEX "IDX_savings_savedById"`);
    await queryRunner.query(`DROP INDEX "IDX_expenses_expenseDate"`);
    await queryRunner.query(`DROP INDEX "IDX_expenses_spentById"`);
    await queryRunner.query(`DROP INDEX "IDX_incomes_receivedDate"`);
    await queryRunner.query(`DROP INDEX "IDX_incomes_earnedId"`);
    await queryRunner.query(`DROP TABLE "savings"`);
    await queryRunner.query(`DROP TABLE "expenses"`);
    await queryRunner.query(`DROP TYPE "public"."expenses_type_enum"`);
    await queryRunner.query(`DROP TABLE "incomes"`);
    await queryRunner.query(`DROP TYPE "public"."incomes_type_enum"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}

module.exports = { InitialSchema1000000000000 };
