// src/database/migrations/1757578000000-EnsureBannersTable.ts
import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm"

export class EnsureBannersTable1757578000000 implements MigrationInterface {
  name = "EnsureBannersTable1757578000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // uuid extension
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"')

    // agar jadval allaqachon bo'lsa — o'tib ketamiz
    const has = await queryRunner.hasTable("banners")
    if (!has) {
      await queryRunner.createTable(
        new Table({
          name: "banners",
          columns: [
            {
              name: "id",
              type: "uuid",
              isPrimary: true,
              generationStrategy: "uuid",
              default: "uuid_generate_v4()",
            },
            { name: "url", type: "text", isNullable: true },
            { name: "desktopImageUrl", type: "text", isNullable: true },
            { name: "tabletImageUrl", type: "text", isNullable: true },
            { name: "mobileImageUrl", type: "text", isNullable: true },
            { name: "sortOrder", type: "int", default: 0 },
            { name: "isActive", type: "boolean", default: true },
            {
              name: "createdAt",
              type: "timestamptz",
              default: "CURRENT_TIMESTAMP",
            },
            {
              name: "updatedAt",
              type: "timestamptz",
              default: "CURRENT_TIMESTAMP",
            },
          ],
        }),
        true
      )

      await queryRunner.createIndex(
        "banners",
        new TableIndex({
          name: "IDX_BANNERS_ACTIVE_CREATED",
          columnNames: ["isActive", "createdAt"],
        })
      )

      await queryRunner.createIndex(
        "banners",
        new TableIndex({
          name: "IDX_BANNERS_SORT_ORDER",
          columnNames: ["sortOrder"],
        })
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const has = await queryRunner.hasTable("banners")
    if (has) {
      await queryRunner
        .dropIndex("banners", "IDX_BANNERS_SORT_ORDER")
        .catch(() => {})
      await queryRunner
        .dropIndex("banners", "IDX_BANNERS_ACTIVE_CREATED")
        .catch(() => {})
      await queryRunner.dropTable("banners")
    }
  }
}
