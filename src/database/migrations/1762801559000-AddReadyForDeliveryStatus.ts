import { MigrationInterface, QueryRunner } from "typeorm"

export class AddReadyForDeliveryStatus1762801559000
  implements MigrationInterface
{
  name = "AddReadyForDeliveryStatus1762801559000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum value already exists
    const enumValueExists = await queryRunner.query(`
      SELECT 1 
      FROM pg_enum 
      WHERE enumlabel = 'ready_for_delivery' 
      AND enumtypid = (
        SELECT oid 
        FROM pg_type 
        WHERE typname = 'order_status_enum'
      )
    `)

    if (enumValueExists.length === 0) {
      // Add new enum value to the existing order_status_enum
      await queryRunner.query(
        `ALTER TYPE "public"."order_status_enum" ADD VALUE 'ready_for_delivery'`
      )
      console.log("Successfully added 'ready_for_delivery' status to order_status_enum")
    } else {
      console.log("'ready_for_delivery' status already exists in order_status_enum")
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Note: PostgreSQL doesn't support removing enum values directly
    // This would require recreating the enum type, which is complex
    // For now, we'll leave the new value in place
    // If rollback is needed, a more complex migration would be required
    console.log(
      "Warning: Cannot remove enum values in PostgreSQL. 'ready_for_delivery' status will remain."
    )
  }
}

