import { MigrationInterface, QueryRunner } from "typeorm"

export class AddNewOrderStatuses1758431431616 implements MigrationInterface {
  name = "AddNewOrderStatuses1758431431616"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add new enum values to the existing order_status_enum
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE 'ready_to_ship'`
    )
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE 'hold'`
    )
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE 'archived'`
    )
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE 'callback'`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Note: PostgreSQL doesn't support removing enum values directly
    // This would require recreating the enum type, which is complex
    // For now, we'll leave the new values in place
    // If rollback is needed, a more complex migration would be required
    console.log(
      "Warning: Cannot remove enum values in PostgreSQL. New statuses will remain."
    )
  }
}
