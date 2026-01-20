import { MigrationInterface, QueryRunner } from "typeorm"

export class AddSellerStatsIndexes1758000000000 implements MigrationInterface {
  name = "AddSellerStatsIndexes1758000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Orders table indexes
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_orders_status ON "order" (status)`)
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON "order" ("createdAt")`)
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_orders_delivery_address ON "order" ("deliveryAddressId")`)

    // OrderItem referral link relationship to seller is already indexed via FK, but add explicit
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_order_item_referral ON "order_item" ("referralLinkId")`
    )

    // ReferralLink.sellerId index
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_referral_link_seller ON "referral_link" ("sellerId")`
    )

    // Address.city used as region
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_addresses_city ON "addresses" (city)`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_addresses_city`)
    await queryRunner.query(`DROP INDEX IF EXISTS idx_referral_link_seller`)
    await queryRunner.query(`DROP INDEX IF EXISTS idx_order_item_referral`)
    await queryRunner.query(`DROP INDEX IF EXISTS idx_orders_delivery_address`)
    await queryRunner.query(`DROP INDEX IF EXISTS idx_orders_created_at`)
    await queryRunner.query(`DROP INDEX IF EXISTS idx_orders_status`)
  }
}


