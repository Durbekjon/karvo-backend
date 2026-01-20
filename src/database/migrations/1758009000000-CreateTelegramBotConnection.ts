import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateTelegramBotConnection1758009000000
  implements MigrationInterface
{
  name = "CreateTelegramBotConnection1758009000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const telegramBotConnectionTableExists = await queryRunner.hasTable("telegram_bot_connection")
    if (telegramBotConnectionTableExists) {
      console.log("CreateTelegramBotConnection migration skipped: telegram_bot_connection table already exists")
      return
    }

    await queryRunner.query(`
      CREATE TABLE "telegram_bot_connection" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "telegramId" varchar(50) NOT NULL,
        "botUsername" varchar(64),
        "metadata" jsonb,
        "isActive" boolean NOT NULL DEFAULT true,
        "lastValidatedAt" timestamptz,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "sellerId" uuid,
        CONSTRAINT "PK_telegram_bot_connection_id" PRIMARY KEY ("id")
      )
    `)

    await queryRunner.query(`
      ALTER TABLE "telegram_bot_connection"
      ADD CONSTRAINT "FK_telegram_bot_connection_seller"
      FOREIGN KEY ("sellerId") REFERENCES "seller"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION
    `)

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_unique_seller_telegram" ON "telegram_bot_connection" ("sellerId", "telegramId")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_unique_seller_telegram"`)
    await queryRunner.query(
      `ALTER TABLE "telegram_bot_connection" DROP CONSTRAINT "FK_telegram_bot_connection_seller"`
    )
    await queryRunner.query(`DROP TABLE "telegram_bot_connection"`)
  }
}
