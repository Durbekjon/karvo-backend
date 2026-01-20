import { MigrationInterface, QueryRunner } from "typeorm"

export class AddProductNumberToProduct1761004000000 implements MigrationInterface {
  name = "AddProductNumberToProduct1761004000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create sequence for productNumber
    await queryRunner.query(`
      CREATE SEQUENCE products_productnumber_seq
    `)

    // Add productNumber column with default from sequence
    await queryRunner.query(`
      ALTER TABLE "products" 
      ADD COLUMN "productNumber" INTEGER DEFAULT nextval('products_productnumber_seq')
    `)

    // Generate productNumber for existing products based on creation order
    await queryRunner.query(`
      UPDATE "products" 
      SET "productNumber" = subquery.row_number
      FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" ASC) as row_number
        FROM "products"
      ) AS subquery
      WHERE "products".id = subquery.id
    `)

    // Set sequence to start from the next available number
    await queryRunner.query(`
      SELECT setval('products_productnumber_seq', (SELECT MAX("productNumber") FROM "products"))
    `)

    // Add unique constraint and index
    await queryRunner.query(`
      ALTER TABLE "products" 
      ADD CONSTRAINT "UQ_products_productNumber" UNIQUE ("productNumber")
    `)

    await queryRunner.query(`
      CREATE INDEX "IDX_products_productNumber" ON "products" ("productNumber")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index and constraint
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_products_productNumber"
    `)

    await queryRunner.query(`
      ALTER TABLE "products" 
      DROP CONSTRAINT IF EXISTS "UQ_products_productNumber"
    `)

    // Drop the column
    await queryRunner.query(`
      ALTER TABLE "products" 
      DROP COLUMN IF EXISTS "productNumber"
    `)

    // Drop the sequence
    await queryRunner.query(`
      DROP SEQUENCE IF EXISTS products_productnumber_seq
    `)
  }
}
