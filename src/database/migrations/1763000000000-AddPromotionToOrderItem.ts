import { MigrationInterface, QueryRunner } from "typeorm"

export class AddPromotionToOrderItem1763000000000
  implements MigrationInterface
{
  name = "AddPromotionToOrderItem1763000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add promotion column if not exists
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM information_schema.columns 
          WHERE table_schema = 'public'
          AND table_name = 'order_item' 
          AND column_name = 'promotion'
        ) THEN
          ALTER TABLE "order_item" ADD COLUMN "promotion" TEXT NULL;
        END IF;
      END $$;
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop promotion column if exists
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 
          FROM information_schema.columns 
          WHERE table_schema = 'public'
          AND table_name = 'order_item' 
          AND column_name = 'promotion'
        ) THEN
          ALTER TABLE "order_item" DROP COLUMN "promotion";
        END IF;
      END $$;
    `)
  }
}

