import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateSettingsTable1758007000000 implements MigrationInterface {
  name = "CreateSettingsTable1758007000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const settingsTableExists = await queryRunner.hasTable("settings")
    if (settingsTableExists) {
      console.log("CreateSettingsTable migration skipped: settings table already exists")
      return
    }

    await queryRunner.query(
      `CREATE TABLE "settings" ("id" integer NOT NULL, "operatorFee" numeric(10,2) NOT NULL DEFAULT '5000', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_settings_id" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `INSERT INTO "settings" ("id", "operatorFee") VALUES (1, '5000') ON CONFLICT DO NOTHING`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "settings"`)
  }
}


