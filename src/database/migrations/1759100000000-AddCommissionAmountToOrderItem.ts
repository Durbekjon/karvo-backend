import { MigrationInterface, QueryRunner, TableColumn } from "typeorm"

export class AddCommissionAmountToOrderItem1759100000000 implements MigrationInterface {
  name = "AddCommissionAmountToOrderItem1759100000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add commissionAmount column to order_item table
    await queryRunner.addColumn(
      "order_item",
      new TableColumn({
        name: "commissionAmount",
        type: "decimal",
        precision: 15,
        scale: 2,
        default: 0,
        isNullable: false,
      })
    )

    // Backfill existing order items with commission amounts from products
    await queryRunner.query(`
      UPDATE order_item 
      SET "commissionAmount" = COALESCE(
        (SELECT p."commissionAmount" 
         FROM products p 
         WHERE p.id = order_item."productId"), 
        0
      )
      WHERE "commissionAmount" = 0
    `)

    // Add index for better query performance
    await queryRunner.query(`
      CREATE INDEX "IDX_order_item_commission_amount" 
      ON "order_item" ("commissionAmount")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the index
    await queryRunner.query(`
      DROP INDEX "IDX_order_item_commission_amount"
    `)

    // Drop the commissionAmount column
    await queryRunner.dropColumn("order_item", "commissionAmount")
  }
}
