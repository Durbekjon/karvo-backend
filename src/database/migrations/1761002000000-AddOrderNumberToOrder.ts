import { MigrationInterface, QueryRunner } from "typeorm"

export class AddOrderNumberToOrder1761002000000 implements MigrationInterface {
  name = "AddOrderNumberToOrder1761002000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add nullable column first
    await queryRunner.query(
      `ALTER TABLE "order" ADD COLUMN IF NOT EXISTS "orderNumber" integer`
    )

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

    // Check if sequence already exists (check pg_class for exact name match)
    const sequenceExists = await queryRunner.query(
      `SELECT 1 FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' 
       AND c.relkind = 'S'
       AND c.relname = 'order_orderNumber_seq'`
    )

    if (sequenceExists.length === 0) {
      // Get max orderNumber value first (PostgreSQL doesn't allow expressions in START WITH)
      // Cast to integer to handle any type mismatches
      const maxOrderNumberResult = await queryRunner.query(
        `SELECT COALESCE(MAX("orderNumber"::integer), 0)::integer as max_value FROM "order"`
      )
      const maxValue = maxOrderNumberResult[0]?.max_value
      const startValue =
        (maxValue !== null && maxValue !== undefined ? Number(maxValue) : 0) + 1

      // Create sequence starting from max existing orderNumber + 1
      await queryRunner.query(
        `CREATE SEQUENCE "order_orderNumber_seq" START WITH ${startValue}`
      )
    }

    // Set default value to next sequence value
    // Use quoted identifier to match the created sequence name
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "orderNumber" SET DEFAULT nextval('"order_orderNumber_seq"')`
    )

    // Check if unique constraint already exists before adding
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
    await queryRunner.query(`DROP SEQUENCE IF EXISTS "order_orderNumber_seq"`)
  }
}
