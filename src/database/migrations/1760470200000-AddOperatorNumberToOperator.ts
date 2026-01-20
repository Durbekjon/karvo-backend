import { MigrationInterface, QueryRunner } from "typeorm"

export class AddOperatorNumberToOperator1760470200000 implements MigrationInterface {
  name = "AddOperatorNumberToOperator1760470200000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add auto-incrementing operatorNumber with uniqueness
    // Using SERIAL to create sequence, default, and NOT NULL
    await queryRunner.query(
      `ALTER TABLE "operator" ADD COLUMN "operatorNumber" SERIAL`
    )

    // Ensure NOT NULL and uniqueness (SERIAL implies NOT NULL via integer + default, but enforce explicitly)
    await queryRunner.query(
      `ALTER TABLE "operator" ALTER COLUMN "operatorNumber" SET NOT NULL`
    )
    await queryRunner.query(
      `ALTER TABLE "operator" ADD CONSTRAINT "UQ_operator_operatorNumber" UNIQUE ("operatorNumber")`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop unique constraint then the column
    await queryRunner.query(
      `ALTER TABLE "operator" DROP CONSTRAINT IF EXISTS "UQ_operator_operatorNumber"`
    )
    await queryRunner.query(
      `ALTER TABLE "operator" DROP COLUMN IF EXISTS "operatorNumber"`
    )
  }
}


