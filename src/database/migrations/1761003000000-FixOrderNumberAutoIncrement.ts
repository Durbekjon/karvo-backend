import { MigrationInterface, QueryRunner } from "typeorm"

export class FixOrderNumberAutoIncrement1761003000000 implements MigrationInterface {
  name = "FixOrderNumberAutoIncrement1761003000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if orderNumber column exists, if not add it
    const columnExists = await queryRunner.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'order' AND column_name = 'orderNumber'
    `)
    
    if (columnExists.length === 0) {
      // Add nullable column first
      await queryRunner.query(
        `ALTER TABLE "order" ADD COLUMN "orderNumber" integer`
      )
    }
    
    // Populate existing rows with sequential numbers (ordered by createdAt)
    await queryRunner.query(
      `UPDATE "order" SET "orderNumber" = subquery.row_number 
       FROM (
         SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" ASC) as row_number 
         FROM "order" 
         WHERE "orderNumber" IS NULL
       ) AS subquery 
       WHERE "order".id = subquery.id`
    )
    
    // Get max orderNumber to start sequence from (handle string values)
    const maxResult = await queryRunner.query(
      `SELECT COALESCE(MAX(CASE 
        WHEN "orderNumber" ~ '^[0-9]+$' THEN "orderNumber"::integer 
        ELSE 0 
      END), 0) as max_num FROM "order"`
    )
    const startValue = (maxResult[0]?.max_num || 0) + 1
    
    // Create sequence starting from max existing orderNumber + 1
    await queryRunner.query(
      `CREATE SEQUENCE IF NOT EXISTS "order_orderNumber_seq" START WITH ${startValue}`
    )
    
    // Set default value to next sequence value
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "orderNumber" SET DEFAULT nextval('"order_orderNumber_seq"')`
    )
    
    // Add unique constraint (check if exists first)
    const constraintExists = await queryRunner.query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'order' AND constraint_name = 'UQ_order_orderNumber'
    `)
    
    if (constraintExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "order" ADD CONSTRAINT "UQ_order_orderNumber" UNIQUE ("orderNumber")`
      )
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT IF EXISTS "UQ_order_orderNumber"`
    )
    await queryRunner.query(
      `ALTER TABLE "order" DROP COLUMN IF EXISTS "orderNumber"`
    )
    await queryRunner.query(
      `DROP SEQUENCE IF EXISTS "order_orderNumber_seq"`
    )
  }
}
