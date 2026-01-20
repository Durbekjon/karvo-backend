import { MigrationInterface, QueryRunner } from "typeorm"

export class FixUserServiceQuery1760466427632 implements MigrationInterface {
  name = "FixUserServiceQuery1760466427632"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // This migration documents the fix for UserService.findAll query
    // The client.apiKey column was removed in a previous migration (1760264625025)
    // This migration ensures the database schema is consistent with the entity definitions
    
    // Verify that client table doesn't have apiKey column
    const clientTableExists = await queryRunner.hasTable("client")
    if (clientTableExists) {
      const clientColumns = await queryRunner.getTable("client")
      const hasApiKeyColumn = clientColumns?.columns.find(col => col.name === "apiKey")
      
      if (hasApiKeyColumn) {
        console.log("Warning: client.apiKey column still exists, but should have been removed in previous migration")
      } else {
        console.log("✓ client.apiKey column correctly removed - UserService query fix is valid")
      }
    }

    // Ensure all required indexes exist for optimal query performance
    const userTableExists = await queryRunner.hasTable("user")
    if (userTableExists) {
      // Check if indexes exist for commonly queried fields
      const userTable = await queryRunner.getTable("user")
      const hasPhoneIndex = userTable?.indices.find(idx => 
        idx.columnNames.includes("phone") && idx.isUnique
      )
      
      if (!hasPhoneIndex) {
        console.log("Creating unique index on user.phone if not exists")
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_user_phone" ON "user" ("phone")`)
      }

      const hasTelegramIdIndex = userTable?.indices.find(idx => 
        idx.columnNames.includes("telegramId") && idx.isUnique
      )
      
      if (!hasTelegramIdIndex) {
        console.log("Creating unique index on user.telegramId if not exists")
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_user_telegramId" ON "user" ("telegramId")`)
      }
    }

    // Ensure seller table has proper indexes
    const sellerTableExists = await queryRunner.hasTable("seller")
    if (sellerTableExists) {
      const sellerTable = await queryRunner.getTable("seller")
      const hasApiKeyIndex = sellerTable?.indices.find(idx => 
        idx.columnNames.includes("apiKey") && idx.isUnique
      )
      
      if (!hasApiKeyIndex) {
        console.log("Creating unique index on seller.apiKey if not exists")
        await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_seller_apiKey" ON "seller" ("apiKey")`)
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // This migration is mostly verification and index creation
    // No destructive operations to rollback
    
    console.log("Rollback: This migration only created indexes and verified schema consistency")
    console.log("No destructive operations to rollback")
  }
}
