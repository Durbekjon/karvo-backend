import { MigrationInterface, QueryRunner, TableColumn } from "typeorm"

export class AddFacebookApiKeyToSeller1725307800000
  implements MigrationInterface
{
  name = "AddFacebookApiKeyToSeller1725307800000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if seller table exists
    const table = await queryRunner.getTable("seller")
    if (!table) {
      console.log("Seller table does not exist. Skipping migration.")
      return
    }

    // Check if columns already exist before adding them
    const hasFacebookApiKey = table.findColumnByName("facebookApiKey")
    const hasFacebookAdAccountId = table.findColumnByName("facebookAdAccountId")

    if (!hasFacebookApiKey) {
      await queryRunner.addColumn(
        "seller",
        new TableColumn({
          name: "facebookApiKey",
          type: "varchar",
          isNullable: true,
        })
      )
    }

    if (!hasFacebookAdAccountId) {
      await queryRunner.addColumn(
        "seller",
        new TableColumn({
          name: "facebookAdAccountId",
          type: "varchar",
          isNullable: true,
        })
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("seller")
    if (!table) {
      return
    }

    const hasFacebookApiKey = table.findColumnByName("facebookApiKey")
    const hasFacebookAdAccountId = table.findColumnByName("facebookAdAccountId")

    if (hasFacebookApiKey) {
      await queryRunner.dropColumn("seller", "facebookApiKey")
    }

    if (hasFacebookAdAccountId) {
      await queryRunner.dropColumn("seller", "facebookAdAccountId")
    }
  }
}
