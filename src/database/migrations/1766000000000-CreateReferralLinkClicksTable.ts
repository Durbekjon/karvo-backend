import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateReferralLinkClicksTable1766000000000
  implements MigrationInterface
{
  name = "CreateReferralLinkClicksTable1766000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable("referral_link_clicks")

    if (!hasTable) {
      await queryRunner.query(`
        CREATE TABLE "referral_link_clicks" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "referral_link_id" uuid NOT NULL,
          "clicked_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
          "ipAddress" character varying(45),
          "userAgent" character varying(500),
          CONSTRAINT "PK_referral_link_clicks_id" PRIMARY KEY ("id")
        )
      `)

      await queryRunner.query(`
        CREATE INDEX "IDX_REFERRAL_LINK_CLICKS_LINK_CREATED"
        ON "referral_link_clicks" ("referral_link_id", "clicked_at")
      `)

      await queryRunner.query(`
        CREATE INDEX "IDX_REFERRAL_LINK_CLICKS_CREATED"
        ON "referral_link_clicks" ("clicked_at")
      `)

      await queryRunner.query(`
        ALTER TABLE "referral_link_clicks"
        ADD CONSTRAINT "FK_referral_link_clicks_referral_link"
        FOREIGN KEY ("referral_link_id") REFERENCES "referral_link"("id")
        ON DELETE CASCADE ON UPDATE NO ACTION
      `)
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable("referral_link_clicks")

    if (tableExists) {
      await queryRunner.query(`
        ALTER TABLE "referral_link_clicks"
        DROP CONSTRAINT IF EXISTS "FK_referral_link_clicks_referral_link"
      `)

      await queryRunner.query(`
        DROP INDEX IF EXISTS "IDX_REFERRAL_LINK_CLICKS_CREATED"
      `)

      await queryRunner.query(`
        DROP INDEX IF EXISTS "IDX_REFERRAL_LINK_CLICKS_LINK_CREATED"
      `)

      await queryRunner.query(`DROP TABLE "referral_link_clicks"`)
    }
  }
}

