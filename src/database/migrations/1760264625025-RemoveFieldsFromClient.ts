import { MigrationInterface, QueryRunner } from "typeorm"

export class RemoveFieldsFromClient1760264625025 implements MigrationInterface {
  name = "RemoveFieldsFromClient1760264625025"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the unique index for apiKey first
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_client_apiKey"`)
    
    // Remove columns from client table
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "defaultAddress"`)
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "secondaryPhone"`)
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "email"`)
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "birthDate"`)
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "gender"`)
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN IF EXISTS "apiKey"`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Re-add the columns back
    await queryRunner.query(`ALTER TABLE "client" ADD "defaultAddress" varchar(500)`)
    await queryRunner.query(`ALTER TABLE "client" ADD "secondaryPhone" varchar(20)`)
    await queryRunner.query(`ALTER TABLE "client" ADD "email" varchar(100)`)
    await queryRunner.query(`ALTER TABLE "client" ADD "birthDate" date`)
    await queryRunner.query(`ALTER TABLE "client" ADD "gender" varchar`)
    
    // Re-add apiKey column with unique constraint
    await queryRunner.query(`ALTER TABLE "client" ADD "apiKey" varchar(255)`)
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_client_apiKey" ON "client" ("apiKey")`
    )
  }
}
