import { MigrationInterface, QueryRunner } from "typeorm"

export class EnsureOperatorBalanceColumn1758007200000 implements MigrationInterface {
  name = "EnsureOperatorBalanceColumn1758007200000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if operator table exists before trying to add column
    const operatorTableExists = await queryRunner.hasTable("operator")
    if (operatorTableExists) {
      // Check if balance column already exists
      const operatorTable = await queryRunner.getTable("operator")
      if (operatorTable) {
        const balanceColumn = operatorTable.findColumnByName("balance")
        if (!balanceColumn) {
          // Add balance column if missing (idempotent)
          await queryRunner.query(
            `ALTER TABLE "operator" ADD COLUMN "balance" numeric(10,2) NOT NULL DEFAULT '0'`
          )
        }
      }
    }
    // If table doesn't exist, skip - it will be created later with the balance column
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if operator table exists before trying to drop column
    const operatorTableExists = await queryRunner.hasTable("operator")
    if (operatorTableExists) {
      const operatorTable = await queryRunner.getTable("operator")
      if (operatorTable) {
        const balanceColumn = operatorTable.findColumnByName("balance")
        if (balanceColumn) {
          await queryRunner.query(`ALTER TABLE "operator" DROP COLUMN "balance"`)
        }
      }
    }
  }
}


