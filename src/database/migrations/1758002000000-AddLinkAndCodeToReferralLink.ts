import { MigrationInterface, QueryRunner } from "typeorm"

export class AddLinkAndCodeToReferralLink1758002000000
  implements MigrationInterface
{
  name = "AddLinkAndCodeToReferralLink1758002000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add link column with default value
    await queryRunner.query(
      `ALTER TABLE "referral_link" ADD "link" varchar(500) NOT NULL DEFAULT ''`
    )

    // Add code column with default value
    await queryRunner.query(
      `ALTER TABLE "referral_link" ADD "code" varchar(20) NOT NULL DEFAULT ''`
    )

    // Update existing records with generated values first
    // Generate unique codes for existing records
    await queryRunner.query(`
      UPDATE "referral_link" 
      SET 
        "code" = LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0'),
        "link" = CONCAT('https://karvo.uz/oqim/', "code")
      WHERE "link" = '' OR "code" = ''
    `)

    // Remove default values to make columns truly NOT NULL
    await queryRunner.query(
      `ALTER TABLE "referral_link" ALTER COLUMN "link" DROP DEFAULT`
    )
    await queryRunner.query(
      `ALTER TABLE "referral_link" ALTER COLUMN "code" DROP DEFAULT`
    )

    // Create unique index for code column after updating all records
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_referral_link_code" ON "referral_link" ("code")`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the unique index
    await queryRunner.query(`DROP INDEX "IDX_referral_link_code"`)

    // Remove the columns
    await queryRunner.query(`ALTER TABLE "referral_link" DROP COLUMN "code"`)
    await queryRunner.query(`ALTER TABLE "referral_link" DROP COLUMN "link"`)
  }
}
