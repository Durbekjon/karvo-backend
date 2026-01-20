import { MigrationInterface, QueryRunner, TableColumn } from "typeorm"

export class AddYoutubeVideoUrlToProduct1725622800000
  implements MigrationInterface
{
  name = "AddYoutubeVideoUrlToProduct1725622800000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "products",
      new TableColumn({
        name: "youtubeVideoUrl",
        type: "text",
        isNullable: true,
      })
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("products", "youtubeVideoUrl")
  }
}
