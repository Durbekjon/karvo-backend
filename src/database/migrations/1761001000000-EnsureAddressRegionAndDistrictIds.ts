import { MigrationInterface, QueryRunner } from "typeorm"

export class EnsureAddressRegionAndDistrictIds1761001000000 implements MigrationInterface {
  name = "EnsureAddressRegionAndDistrictIds1761001000000"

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
      `ALTER TABLE "addresses" DROP COLUMN IF EXISTS "districtId"`
    )
    await queryRunner.query(
      `ALTER TABLE "addresses" DROP COLUMN IF EXISTS "regionId"`
    )
  }
}


