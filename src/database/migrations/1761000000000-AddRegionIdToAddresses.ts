import { MigrationInterface, QueryRunner } from "typeorm"

export class AddRegionIdToAddresses1761000000000 implements MigrationInterface {
  name = "AddRegionIdToAddresses1761000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "addresses" ADD COLUMN IF NOT EXISTS "regionId" varchar(128)`
    )
    await queryRunner.query(
      `ALTER TABLE "addresses" ADD COLUMN IF NOT EXISTS "districtId" varchar(128)`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "addresses" DROP COLUMN IF EXISTS "regionId"`
    )
    await queryRunner.query(
      `ALTER TABLE "addresses" DROP COLUMN IF EXISTS "districtId"`
    )
  }
}


