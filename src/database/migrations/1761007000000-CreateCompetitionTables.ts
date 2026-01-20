import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateCompetitionTables1761007000000 implements MigrationInterface {
  name = "CreateCompetitionTables1761007000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if competitions table already exists
    const competitionsTableExists = await queryRunner.hasTable("competitions")
    if (competitionsTableExists) {
      console.log("CreateCompetitionTables migration skipped: competitions table already exists")
      return
    }

    // Create competitions table
    await queryRunner.query(`
      CREATE TABLE "competitions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "startDate" TIMESTAMP NOT NULL,
        "finishDate" TIMESTAMP NOT NULL,
        "isActive" boolean NOT NULL DEFAULT false,
        "isFinished" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_competitions" PRIMARY KEY ("id")
      )
    `)

    // Create competition_prizes table
    await queryRunner.query(`
      CREATE TABLE "competition_prizes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "rank" varchar(50) NOT NULL,
        "prize" text NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "competitionId" uuid NOT NULL,
        CONSTRAINT "PK_competition_prizes" PRIMARY KEY ("id")
      )
    `)

    // Create competition_participants table
    await queryRunner.query(`
      CREATE TABLE "competition_participants" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "points" integer NOT NULL DEFAULT 0,
        "joinedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "competitionId" uuid NOT NULL,
        "sellerId" uuid NOT NULL,
        CONSTRAINT "PK_competition_participants" PRIMARY KEY ("id")
      )
    `)

    // Add foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "competition_prizes" 
      ADD CONSTRAINT "FK_competition_prizes_competition" 
      FOREIGN KEY ("competitionId") REFERENCES "competitions"("id") ON DELETE CASCADE
    `)

    await queryRunner.query(`
      ALTER TABLE "competition_participants" 
      ADD CONSTRAINT "FK_competition_participants_competition" 
      FOREIGN KEY ("competitionId") REFERENCES "competitions"("id") ON DELETE CASCADE
    `)

    await queryRunner.query(`
      ALTER TABLE "competition_participants" 
      ADD CONSTRAINT "FK_competition_participants_seller" 
      FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE CASCADE
    `)

    // Create indexes for performance
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_competitions_isActive" ON "competitions" ("isActive")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_competitions_isFinished" ON "competitions" ("isFinished")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_competition_participants_points" ON "competition_participants" ("points" DESC)
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_competition_participants_competition_seller" ON "competition_participants" ("competitionId", "sellerId")
    `)

    // Create unique constraint to ensure only one active competition
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_competitions_single_active" ON "competitions" ("isActive") 
      WHERE "isActive" = true
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_competitions_single_active"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_competition_participants_competition_seller"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_competition_participants_points"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_competitions_isFinished"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_competitions_isActive"`)

    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "competition_participants" DROP CONSTRAINT IF EXISTS "FK_competition_participants_seller"`)
    await queryRunner.query(`ALTER TABLE "competition_participants" DROP CONSTRAINT IF EXISTS "FK_competition_participants_competition"`)
    await queryRunner.query(`ALTER TABLE "competition_prizes" DROP CONSTRAINT IF EXISTS "FK_competition_prizes_competition"`)

    // Drop tables
    await queryRunner.query(`DROP TABLE IF EXISTS "competition_participants"`)
    await queryRunner.query(`DROP TABLE IF EXISTS "competition_prizes"`)
    await queryRunner.query(`DROP TABLE IF EXISTS "competitions"`)
  }
}
