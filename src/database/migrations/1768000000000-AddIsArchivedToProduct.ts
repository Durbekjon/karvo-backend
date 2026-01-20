import { MigrationInterface, QueryRunner } from "typeorm"

export class AddIsArchivedToProduct1768000000000
  implements MigrationInterface
{
  name = "AddIsArchivedToProduct1768000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add isArchived column if not exists
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM information_schema.columns 
          WHERE table_schema = 'public'
          AND table_name = 'products' 
          AND column_name = 'isArchived'
        ) THEN
          ALTER TABLE "products" ADD COLUMN "isArchived" BOOLEAN NOT NULL DEFAULT false;
          CREATE INDEX IF NOT EXISTS "IDX_products_isArchived" ON "products" ("isArchived");
        END IF;
      END $$;
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop isArchived column if exists
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 
          FROM information_schema.columns 
          WHERE table_schema = 'public'
          AND table_name = 'products' 
          AND column_name = 'isArchived'
        ) THEN
          DROP INDEX IF EXISTS "IDX_products_isArchived";
          ALTER TABLE "products" DROP COLUMN "isArchived";
        END IF;
      END $$;
    `)
  }
}

