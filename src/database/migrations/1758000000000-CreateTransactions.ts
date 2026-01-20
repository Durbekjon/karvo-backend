import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from "typeorm"

export class CreateTransactions1758000000000 implements MigrationInterface {
  name = "CreateTransactions1758000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "withdraw_requests",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          { name: "sellerId", type: "uuid", isNullable: false },
          { name: "cardNumber", type: "varchar", length: "16" },
          { name: "amount", type: "bigint" },
          { name: "status", type: "varchar" },
          { name: "createdAt", type: "timestamp", default: "now()" },
        ],
      })
    )

    await queryRunner.createForeignKey(
      "withdraw_requests",
      new TableForeignKey({
        columnNames: ["sellerId"],
        referencedTableName: "seller",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      })
    )

    await queryRunner.createTable(
      new Table({
        name: "transactions",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          { name: "sellerId", type: "uuid", isNullable: false },
          { name: "amount", type: "bigint" },
          { name: "category", type: "varchar" },
          { name: "createdAt", type: "timestamp", default: "now()" },
        ],
      })
    )

    await queryRunner.createForeignKey(
      "transactions",
      new TableForeignKey({
        columnNames: ["sellerId"],
        referencedTableName: "seller",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      })
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("transactions", true)
    await queryRunner.dropTable("withdraw_requests", true)
  }
}
