import { MigrationInterface, QueryRunner } from "typeorm"

export class RemoveTypeFromAddress1760265100308 implements MigrationInterface {
  name = "RemoveTypeFromAddress1760265100308"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove the type column from addresses table
    await queryRunner.query(`ALTER TABLE "addresses" DROP COLUMN IF EXISTS "type"`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Re-add the type column with enum constraint and default value
    await queryRunner.query(`
      ALTER TABLE "addresses" 
      ADD "type" varchar CHECK ("type" IN ('home', 'office', 'other')) DEFAULT 'home'
    `)
  }
}
