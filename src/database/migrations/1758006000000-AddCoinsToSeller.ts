import { MigrationInterface, QueryRunner } from "typeorm"

export class AddCoinsToSeller1758006000000 implements MigrationInterface {
  name = "AddCoinsToSeller1758006000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("seller")
    if (!table) {
      console.log("Seller table does not exist. Skipping migration.")
      return
    }

    const hasCoins = table.findColumnByName("coins")
    if (!hasCoins) {
      await queryRunner.query(
        `ALTER TABLE "seller" ADD "coins" integer NOT NULL DEFAULT 0`
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("seller")
    if (!table) {
      return
    }

    const hasCoins = table.findColumnByName("coins")
    if (hasCoins) {
      await queryRunner.query(`ALTER TABLE "seller" DROP COLUMN "coins"`)
    }
  }
}


