import { MigrationInterface, QueryRunner, Table } from "typeorm"

export class CreateOrderRequestTable1761005000000 implements MigrationInterface {
  name = "CreateOrderRequestTable1761005000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create order_request table
    await queryRunner.createTable(
      new Table({
        name: "order_request",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          {
            name: "orderId",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "sellerId",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "createdAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updatedAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
        indices: [
          {
            name: "IDX_order_request_order_id",
            columnNames: ["orderId"],
          },
          {
            name: "IDX_order_request_seller_id",
            columnNames: ["sellerId"],
          },
        ],
        foreignKeys: [
          {
            name: "FK_order_request_order",
            columnNames: ["orderId"],
            referencedColumnNames: ["id"],
            referencedTableName: "order",
            onDelete: "CASCADE",
          },
          {
            name: "FK_order_request_seller",
            columnNames: ["sellerId"],
            referencedColumnNames: ["id"],
            referencedTableName: "seller",
            onDelete: "CASCADE",
          },
        ],
      }),
      true
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop table (this will also drop indexes and foreign keys)
    await queryRunner.dropTable("order_request")
  }
}
