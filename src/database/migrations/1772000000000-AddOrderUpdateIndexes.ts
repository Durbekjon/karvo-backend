import { MigrationInterface, QueryRunner } from "typeorm"

/**
 * Adds critical indexes for order table to prevent sequential scans
 * and improve lock acquisition performance.
 * 
 * Fixes:
 * - Status + updatedAt queries (used in order listings)
 * - Delivery man + status queries
 * - Lock acquisition optimization
 * - General updatedAt sorting
 */
export class AddOrderUpdateIndexes1772000000000
  implements MigrationInterface
{
  name = "AddOrderUpdateIndexes1772000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if migration was already executed by checking if migration record exists
    const migrationExists = await queryRunner.query(`
      SELECT 1 FROM "migrations" 
      WHERE "name" = 'AddOrderUpdateIndexes1772000000000'
    `)
    
    if (migrationExists.length > 0) {
      console.log("AddOrderUpdateIndexes migration skipped: migration record already exists")
      return
    }

    // Also check if indexes exist (in case migration was partially executed)
    const indexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_order_status_updated_at' 
      AND tablename = 'order'
    `)
    
    if (indexExists.length > 0) {
      console.log("AddOrderUpdateIndexes migration skipped: indexes already exist")
      // Migration was partially executed - indexes exist but record doesn't
      // Note: If TypeORM fails to insert the migration record due to duplicate ID,
      // you may need to manually fix the migrations table sequence:
      // SELECT setval(pg_get_serial_sequence('migrations', 'id'), (SELECT MAX(id) FROM migrations));
      return
    }

    // Critical: Status + updatedAt for listing queries with status filter
    // Used in: getOrders(), getOrdersByOperator() with status filter
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_status_updated_at" 
      ON "order" ("status", "updatedAt" DESC)
    `)

    // Critical: Delivery man + status for delivery queries
    // Used in: getOrdersByDelivery() with status filtering
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_delivery_status" 
      ON "order" ("assignedDeliveryManId", "status")
      WHERE "assignedDeliveryManId" IS NOT NULL
    `)

    // Optimization: id + status for faster lock acquisition
    // Helps PostgreSQL find and lock rows faster during UPDATE queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_id_status" 
      ON "order" ("id", "status")
    `)

    // Optimization: updatedAt for general sorting (when no status filter)
    // Used in: getOrders() default sorting, getOrdersByOperator()
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_updated_at_desc" 
      ON "order" ("updatedAt" DESC)
    `)

    // Optimization: Composite index for operator queries with status
    // Complements existing IDX_order_assigned_operator_status_created
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_operator_status_updated" 
      ON "order" ("assignedOperatorId", "status", "updatedAt" DESC)
      WHERE "assignedOperatorId" IS NOT NULL
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_operator_status_updated"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_updated_at_desc"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_id_status"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_delivery_status"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_status_updated_at"`
    )
  }
}

