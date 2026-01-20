import { MigrationInterface, QueryRunner } from "typeorm"

export class AddDeleteStateToProp1757134109659 implements MigrationInterface {
  name = "AddDeleteStateToProp1757134109659"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum type exists before creating
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'facebook_lead_status_enum'
    `)
    if (enumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."facebook_lead_status_enum" AS ENUM('new', 'contacted', 'qualified', 'converted', 'lost')`
      )
    }

    // Check if table exists before creating
    const tableExists = await queryRunner.hasTable("facebook_lead")
    if (!tableExists) {
      await queryRunner.query(
        `CREATE TABLE "facebook_lead" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "facebookLeadId" character varying NOT NULL, "name" character varying NOT NULL, "phone" character varying NOT NULL, "email" character varying, "additionalData" json, "status" "public"."facebook_lead_status_enum" NOT NULL DEFAULT 'new', "notes" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "referralLinkId" uuid, "sellerId" uuid, CONSTRAINT "PK_d3ae95eaf76fd3363bb60b12515" PRIMARY KEY ("id"))`
      )
    }

    // Check if property table exists and deleted column doesn't exist
    const propertyTable = await queryRunner.getTable("property")
    if (propertyTable) {
      const hasDeletedColumn = propertyTable.findColumnByName("deleted")
      if (!hasDeletedColumn) {
        await queryRunner.query(
          `ALTER TABLE "property" ADD "deleted" boolean NOT NULL DEFAULT false`
        )
      }
    }

    // Check if foreign key constraints exist before adding (check table exists again after potential creation)
    const facebookLeadTableExists = await queryRunner.hasTable("facebook_lead")
    if (facebookLeadTableExists) {
      const fk1Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'facebook_lead' AND constraint_name = 'FK_15f813d4d5d581dda076ba14518'
      `)
      if (fk1Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "facebook_lead" ADD CONSTRAINT "FK_15f813d4d5d581dda076ba14518" FOREIGN KEY ("referralLinkId") REFERENCES "referral_link"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }

      const fk2Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'facebook_lead' AND constraint_name = 'FK_ba864a0e86efb79e9619e79e400'
      `)
      if (fk2Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "facebook_lead" ADD CONSTRAINT "FK_ba864a0e86efb79e9619e79e400" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable("facebook_lead")
    
    if (tableExists) {
      const fk2Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'facebook_lead' AND constraint_name = 'FK_ba864a0e86efb79e9619e79e400'
      `)
      if (fk2Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "facebook_lead" DROP CONSTRAINT "FK_ba864a0e86efb79e9619e79e400"`
        )
      }

      const fk1Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'facebook_lead' AND constraint_name = 'FK_15f813d4d5d581dda076ba14518'
      `)
      if (fk1Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "facebook_lead" DROP CONSTRAINT "FK_15f813d4d5d581dda076ba14518"`
        )
      }
    }

    const propertyTable = await queryRunner.getTable("property")
    if (propertyTable) {
      const hasDeletedColumn = propertyTable.findColumnByName("deleted")
      if (hasDeletedColumn) {
        await queryRunner.query(`ALTER TABLE "property" DROP COLUMN "deleted"`)
      }
    }

    if (tableExists) {
      await queryRunner.query(`DROP TABLE "facebook_lead"`)
    }

    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'facebook_lead_status_enum'
    `)
    if (enumExists.length > 0) {
      await queryRunner.query(`DROP TYPE "public"."facebook_lead_status_enum"`)
    }
  }
}
