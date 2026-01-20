import { MigrationInterface, QueryRunner } from "typeorm"

/**
 * Performance indexes for product listing/detail and withdraw updates.
 */
export class AddProductAndWithdrawIndexes1771000000000
  implements MigrationInterface
{
  name = "AddProductAndWithdrawIndexes1771000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Popular products (public listings)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_popular_active_instock"
      ON "products" ("isPopular", "quantity", "createdAt")
      WHERE "isPopular" = true AND "isArchived" = false
    `)

    // New products (public listings)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_new_active_instock"
      ON "products" ("isNew", "quantity", "createdAt")
      WHERE "isNew" = true AND "isArchived" = false
    `)

    // Referral link lookup by code
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_referral_link_code"
      ON "referral_link" ("code")
    `)

    // Withdraw requests filtering by seller + status
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_withdraw_requests_seller_status"
      ON "withdraw_requests" ("sellerId", "status")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_withdraw_requests_seller_status"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_referral_link_code"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_products_new_active_instock"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_products_popular_active_instock"`
    )
  }
}

