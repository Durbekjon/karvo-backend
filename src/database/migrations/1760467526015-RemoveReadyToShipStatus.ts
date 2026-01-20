import { MigrationInterface, QueryRunner } from "typeorm"

export class RemoveReadyToShipStatus1760467526015 implements MigrationInterface {
  name = "RemoveReadyToShipStatus1760467526015"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, check if there are any orders with 'ready_to_ship' status
    // Use text casting to avoid PostgreSQL's enum safety check for newly added values
    const ordersWithReadyToShip = await queryRunner.query(
      `SELECT COUNT(*) as count FROM "order" WHERE status::text = 'ready_to_ship'`
    )
    
    if (ordersWithReadyToShip[0]?.count > 0) {
      console.log(`Found ${ordersWithReadyToShip[0].count} orders with 'ready_to_ship' status`)
      console.log("Updating these orders to 'delivering' status...")
      
      // Update orders with 'ready_to_ship' status to 'delivering'
      // Use text casting to avoid enum safety check
      await queryRunner.query(
        `UPDATE "order" SET status = 'delivering'::order_status_enum WHERE status::text = 'ready_to_ship'`
      )
    }

    // Create a new enum type without 'ready_to_ship'
    await queryRunner.query(`
      CREATE TYPE "public"."order_status_enum_new" AS ENUM (
        'rejected',
        'delivered', 
        'delivering',
        'pending',
        'new',
        'hold',
        'archived',
        'callback',
        'returned'
      )
    `)

    // Drop default to allow type change
    await queryRunner.query(`
      ALTER TABLE "order"
      ALTER COLUMN "status" DROP DEFAULT
    `)

    // Update the order table to use the new enum type
    await queryRunner.query(`
      ALTER TABLE "order" 
      ALTER COLUMN "status" TYPE "public"."order_status_enum_new" 
      USING "status"::text::"public"."order_status_enum_new"
    `)

    // Drop the old enum type
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`)

    // Rename the new enum type to the original name
    await queryRunner.query(`ALTER TYPE "public"."order_status_enum_new" RENAME TO "order_status_enum"`)

    // Restore default value
    await queryRunner.query(`
      ALTER TABLE "order"
      ALTER COLUMN "status" SET DEFAULT 'new'::order_status_enum
    `)

    console.log("Successfully removed 'ready_to_ship' status from order_status_enum")
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Re-add 'ready_to_ship' to the enum
    await queryRunner.query(`
      CREATE TYPE "public"."order_status_enum_old" AS ENUM (
        'rejected',
        'delivered', 
        'delivering',
        'pending',
        'new',
        'hold',
        'archived',
        'callback',
        'returned',
        'ready_to_ship'
      )
    `)

    // Drop default before type change
    await queryRunner.query(`
      ALTER TABLE "order"
      ALTER COLUMN "status" DROP DEFAULT
    `)

    // Update the order table to use the old enum type
    await queryRunner.query(`
      ALTER TABLE "order" 
      ALTER COLUMN "status" TYPE "public"."order_status_enum_old" 
      USING "status"::text::"public"."order_status_enum_old"
    `)

    // Drop the current enum type
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`)

    // Rename the old enum type back to the original name
    await queryRunner.query(`ALTER TYPE "public"."order_status_enum_old" RENAME TO "order_status_enum"`)

    // Restore default
    await queryRunner.query(`
      ALTER TABLE "order"
      ALTER COLUMN "status" SET DEFAULT 'new'::order_status_enum
    `)

    console.log("Successfully restored 'ready_to_ship' status to order_status_enum")
  }
}

