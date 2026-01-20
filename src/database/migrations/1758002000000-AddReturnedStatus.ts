import { MigrationInterface, QueryRunner } from "typeorm"

export class AddReturnedStatus1758002000000 implements MigrationInterface {
  name = "AddReturnedStatus1758002000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add 'returned' value to the existing order_status_enum
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum" ADD VALUE 'returned'`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Note: PostgreSQL doesn't support removing enum values directly
    // This would require recreating the enum type, which is complex
    // For now, we'll leave the new value in place
    // If rollback is needed, a more complex migration would be required
    console.log(
      "Warning: Cannot remove enum values in PostgreSQL. 'returned' status will remain."
    )
  }
}
