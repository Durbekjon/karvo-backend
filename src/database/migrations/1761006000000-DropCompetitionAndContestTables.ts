import { MigrationInterface, QueryRunner } from "typeorm"

export class DropCompetitionAndContestTables1761006000000 implements MigrationInterface {
  name = "DropCompetitionAndContestTables1761006000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop competition-related tables
    await queryRunner.query(`DROP TABLE IF EXISTS "competition_participants" CASCADE`)
    await queryRunner.query(`DROP TABLE IF EXISTS "competition_prizes" CASCADE`)
    await queryRunner.query(`DROP TABLE IF EXISTS "competitions" CASCADE`)

    // Drop contest-related tables
    await queryRunner.query(`DROP TABLE IF EXISTS "contest_participants" CASCADE`)
    await queryRunner.query(`DROP TABLE IF EXISTS "contest_prizes" CASCADE`)
    await queryRunner.query(`DROP TABLE IF EXISTS "contest_translations" CASCADE`)
    await queryRunner.query(`DROP TABLE IF EXISTS "contests" CASCADE`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // This migration is irreversible - we don't recreate the tables
    // as they are being permanently removed from the system
    throw new Error("This migration cannot be reversed - competition and contest modules have been removed")
  }
}
