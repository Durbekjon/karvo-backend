import { MigrationInterface, QueryRunner } from "typeorm"

export class AddAssignedDeliveryManIdToOrder1761008000000
  implements MigrationInterface
{
  name = "AddAssignedDeliveryManIdToOrder1761008000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if column already exists
    const orderTable = await queryRunner.getTable("order")
    const columnExists = orderTable?.findColumnByName("assignedDeliveryManId")

    if (!columnExists) {
      // Add the column if it doesn't exist
      await queryRunner.query(
        `ALTER TABLE "order" ADD COLUMN "assignedDeliveryManId" uuid`
      )
    }

    // Check if foreign key constraint already exists
    const fkExists = await queryRunner.query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'order' 
      AND constraint_name = 'FK_bd18eef9a3c9d05a433c9fe23ff'
    `)

    if (fkExists.length === 0) {
      // Add foreign key constraint if it doesn't exist
      await queryRunner.query(
        `ALTER TABLE "order" 
         ADD CONSTRAINT "FK_bd18eef9a3c9d05a433c9fe23ff" 
         FOREIGN KEY ("assignedDeliveryManId") 
         REFERENCES "user"("id") 
         ON DELETE NO ACTION 
         ON UPDATE NO ACTION`
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraint if it exists
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT IF EXISTS "FK_bd18eef9a3c9d05a433c9fe23ff"`
    )

    // Drop column if it exists
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN IF EXISTS "assignedDeliveryManId"`
    )
  }
}

