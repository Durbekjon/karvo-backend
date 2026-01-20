// @migrations/1760466427633-OptimizeLoginPerformance.ts
import { MigrationInterface, QueryRunner } from "typeorm"

export class OptimizeLoginPerformance1760466427633 implements MigrationInterface {
  name = "OptimizeLoginPerformance1760466427633"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add composite index for phone + isActive for faster login queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_phone_active" 
      ON "user" ("phone", "isActive") 
      WHERE "isActive" = true
    `)

    // Add index for password field to optimize password comparison queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_password" 
      ON "user" ("password") 
      WHERE "password" IS NOT NULL
    `)

    // Add index for status field for faster filtering
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_status" 
      ON "user" ("status")
    `)

    // Add index for role field for faster role-based queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_role" 
      ON "user" ("role")
    `)

    // Add partial index for active users only (most common query pattern)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_active_users" 
      ON "user" ("id", "phone", "name", "role", "status") 
      WHERE "isActive" = true
    `)

    console.log("✅ Login performance indexes created successfully")
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the indexes in reverse order
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_active_users"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_role"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_status"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_password"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_phone_active"`)
    
    console.log("✅ Login performance indexes dropped successfully")
  }
}
