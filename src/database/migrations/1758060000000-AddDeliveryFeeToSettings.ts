import { MigrationInterface, QueryRunner } from "typeorm"

export class AddDeliveryPriceToSettings1758060000000 implements MigrationInterface {
  name = "AddDeliveryPriceToSettings1758060000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "deliveryPrice" numeric(10,2) NOT NULL DEFAULT '0'`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "settings" DROP COLUMN IF EXISTS "deliveryPrice"`
    )
  }
}


