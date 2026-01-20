import { MigrationInterface, QueryRunner } from "typeorm"

export class AddSettlementAppliedToOrder1758007100000
  implements MigrationInterface
{
  name = "AddSettlementAppliedToOrder1758007100000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" ADD "settlementApplied" boolean NOT NULL DEFAULT false`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN "settlementApplied"`
    )
  }
}


