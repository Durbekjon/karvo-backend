import { MigrationInterface, QueryRunner } from "typeorm"

export class AddReturnSettlementFlag1758003000000 implements MigrationInterface {
  name = "AddReturnSettlementFlag1758003000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add returnSettlementApplied column to order table
    await queryRunner.query(
      `ALTER TABLE "order" ADD "returnSettlementApplied" boolean NOT NULL DEFAULT false`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove returnSettlementApplied column from order table
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "returnSettlementApplied"`
    )
  }
}
