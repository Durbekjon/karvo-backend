import { MigrationInterface, QueryRunner } from "typeorm"

export class AddApiKeyToClient1758004000000 implements MigrationInterface {
  name = "AddApiKeyToClient1758004000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add apiKey column to client table
    await queryRunner.query(`ALTER TABLE "client" ADD "apiKey" varchar(255)`)

    // Create unique index for apiKey column
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_client_apiKey" ON "client" ("apiKey")`
    )

    // Generate API keys for existing clients
    await queryRunner.query(`
      UPDATE "client" 
      SET "apiKey" = CONCAT('api_', SUBSTRING(MD5(RANDOM()::TEXT), 1, 32))
      WHERE "apiKey" IS NULL
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the unique index
    await queryRunner.query(`DROP INDEX "IDX_client_apiKey"`)

    // Remove the column
    await queryRunner.query(`ALTER TABLE "client" DROP COLUMN "apiKey"`)
  }
}
