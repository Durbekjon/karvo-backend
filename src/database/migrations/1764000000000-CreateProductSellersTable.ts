import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateProductSellersTable1764000000000
  implements MigrationInterface
{
  name = "CreateProductSellersTable1764000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if table already exists
    const tableExists = await queryRunner.hasTable("product_sellers")
    if (tableExists) {
      console.log(
        "[Migration] product_sellers table already exists, skipping creation"
      )
      return
    }

    // Create product_sellers table
    await queryRunner.query(`
      CREATE TABLE "product_sellers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "productId" uuid,
        "sellerId" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_product_sellers_id" PRIMARY KEY ("id")
      )
    `)

    // Create index on createdAt
    await queryRunner.query(`
      CREATE INDEX "IDX_product_sellers_created_at" 
      ON "product_sellers" ("createdAt")
    `)

    // Create foreign key to products table
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'FK_product_sellers_product'
        ) THEN
          ALTER TABLE "product_sellers" 
          ADD CONSTRAINT "FK_product_sellers_product" 
          FOREIGN KEY ("productId") 
          REFERENCES "products"("id") 
          ON DELETE CASCADE 
          ON UPDATE NO ACTION;
        END IF;
      END $$;
    `)

    // Create foreign key to seller table
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'FK_product_sellers_seller'
        ) THEN
          ALTER TABLE "product_sellers" 
          ADD CONSTRAINT "FK_product_sellers_seller" 
          FOREIGN KEY ("sellerId") 
          REFERENCES "seller"("id") 
          ON DELETE CASCADE 
          ON UPDATE NO ACTION;
        END IF;
      END $$;
    `)

    // Create indexes on foreign keys for better query performance
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM pg_indexes 
          WHERE schemaname = 'public'
          AND tablename = 'product_sellers' 
          AND indexname = 'IDX_product_sellers_product_id'
        ) THEN
          CREATE INDEX "IDX_product_sellers_product_id" 
          ON "product_sellers" ("productId");
        END IF;
      END $$;
    `)

    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM pg_indexes 
          WHERE schemaname = 'public'
          AND tablename = 'product_sellers' 
          AND indexname = 'IDX_product_sellers_seller_id'
        ) THEN
          CREATE INDEX "IDX_product_sellers_seller_id" 
          ON "product_sellers" ("sellerId");
        END IF;
      END $$;
    `)

    // Create unique constraint to prevent duplicate product-seller relationships
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'UQ_product_sellers_product_seller'
        ) THEN
          ALTER TABLE "product_sellers" 
          ADD CONSTRAINT "UQ_product_sellers_product_seller" 
          UNIQUE ("productId", "sellerId");
        END IF;
      END $$;
    `)

    console.log("[Migration] product_sellers table created successfully")
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if table exists before dropping
    const tableExists = await queryRunner.hasTable("product_sellers")
    if (!tableExists) {
      console.log(
        "[Migration] product_sellers table does not exist, skipping drop"
      )
      return
    }

    // Drop foreign key constraints first
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'FK_product_sellers_product'
        ) THEN
          ALTER TABLE "product_sellers" 
          DROP CONSTRAINT "FK_product_sellers_product";
        END IF;
      END $$;
    `)

    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'FK_product_sellers_seller'
        ) THEN
          ALTER TABLE "product_sellers" 
          DROP CONSTRAINT "FK_product_sellers_seller";
        END IF;
      END $$;
    `)

    // Drop unique constraint
    await queryRunner.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 
          FROM information_schema.table_constraints 
          WHERE table_schema = 'public'
          AND table_name = 'product_sellers' 
          AND constraint_name = 'UQ_product_sellers_product_seller'
        ) THEN
          ALTER TABLE "product_sellers" 
          DROP CONSTRAINT "UQ_product_sellers_product_seller";
        END IF;
      END $$;
    `)

    // Drop indexes
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_product_sellers_created_at"
    `)
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_product_sellers_product_id"
    `)
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_product_sellers_seller_id"
    `)

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "product_sellers"`)

    console.log("[Migration] product_sellers table dropped successfully")
  }
}

