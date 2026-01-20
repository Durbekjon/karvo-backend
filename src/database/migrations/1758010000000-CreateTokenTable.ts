import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateTokenTable1758010000000 implements MigrationInterface {
  name = "CreateTokenTable1758010000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const tokenTableExists = await queryRunner.hasTable("token")
    if (tokenTableExists) {
      console.log("CreateTokenTable migration skipped: token table already exists")
      return
    }

    // Create token table
    await queryRunner.query(`
      CREATE TABLE "token" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "token" text NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "description" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_d9959ee7e17e2293893444ea371" UNIQUE ("token"),
        CONSTRAINT "PK_82fae97f905930df5d62a702fc9" PRIMARY KEY ("id")
      )
    `)

    // Create unique index on token field
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_token_token" ON "token" ("token")
    `)

    // Create index on isActive field for faster queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_token_isActive" ON "token" ("isActive")
    `)

    // Create index on createdAt for ordering
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_token_createdAt" ON "token" ("createdAt")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_token_createdAt"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_token_isActive"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_token_token"`)

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "token"`)
  }
}
