import { MigrationInterface, QueryRunner } from "typeorm"

export class OptimizeProductEntity1725623000000 implements MigrationInterface {
  name = "OptimizeProductEntity1725623000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add YouTube video URL column if not exists
    await queryRunner.query(`
            DO $$ 
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 
                    FROM information_schema.columns 
                    WHERE table_name = 'products' 
                    AND column_name = 'youtubeVideoUrl'
                ) THEN
                    ALTER TABLE products ADD COLUMN "youtubeVideoUrl" TEXT NULL;
                END IF;
            END $$;
        `)

    // Remove SKU column if exists (not needed for current requirements)
    await queryRunner.query(`
            DO $$ 
            BEGIN
                IF EXISTS (
                    SELECT 1 
                    FROM information_schema.columns 
                    WHERE table_name = 'products' 
                    AND column_name = 'sku'
                ) THEN
                    ALTER TABLE products DROP COLUMN sku;
                END IF;
            END $$;
        `)

    // Add deleted column to property table if not exists
    await queryRunner.query(`
            DO $$ 
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 
                    FROM information_schema.columns 
                    WHERE table_name = 'property' 
                    AND column_name = 'deleted'
                ) THEN
                    ALTER TABLE property ADD COLUMN deleted BOOLEAN DEFAULT false;
                END IF;
            END $$;
        `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverse the changes
    await queryRunner.query(
      `ALTER TABLE products DROP COLUMN IF EXISTS "youtubeVideoUrl"`
    )
    await queryRunner.query(
      `ALTER TABLE products ADD COLUMN IF NOT EXISTS sku VARCHAR(50) UNIQUE`
    )
    await queryRunner.query(
      `ALTER TABLE property DROP COLUMN IF EXISTS deleted`
    )
  }
}
