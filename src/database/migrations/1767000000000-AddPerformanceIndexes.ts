import { MigrationInterface, QueryRunner } from "typeorm"

export class AddPerformanceIndexes1767000000000 implements MigrationInterface {
  name = "AddPerformanceIndexes1767000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Indexes for product queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_quantity_created_at" 
      ON "products" ("quantity", "createdAt" DESC)
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_translation_product_id" 
      ON "product_translation" ("productId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_image_product_id" 
      ON "product_image" ("productId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_property_value_product_id" 
      ON "product_property_value" ("productId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_subcategory_category_id" 
      ON "subcategory" ("categoryId")
    `)

    // Indexes for popular products query (order_item + order)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_status_created_at" 
      ON "order" ("status", "createdAt" DESC)
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_product_order" 
      ON "order_item" ("productId", "orderId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_order_id" 
      ON "order_item" ("orderId")
    `)

    // Indexes for operator orders
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_assigned_operator_status_created" 
      ON "order" ("assignedOperatorId", "status", "createdAt" DESC)
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_delivery_address_id" 
      ON "order" ("deliveryAddressId")
    `)

    // Indexes for stats queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_created_at" 
      ON "order" ("createdAt" DESC)
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_created_at_operator" 
      ON "order" ("assignedOperatorId", "createdAt" DESC)
    `)

    // Indexes for banner queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_banner_sort_order_created_at" 
      ON "banners" ("sortOrder", "createdAt" DESC)
    `)

    // Indexes for seller search in order queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_seller_user_id" 
      ON "seller" ("userId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_phone" 
      ON "user" ("phone")
    `)

    // Index for referral link queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_referral_link_product_id" 
      ON "referral_link" ("productId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_referral_link_seller_id" 
      ON "referral_link" ("sellerId")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_product_quantity_created_at"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_product_translation_product_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_product_image_product_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_product_property_value_product_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_subcategory_category_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_status_created_at"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_item_product_order"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_item_order_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_assigned_operator_status_created"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_delivery_address_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_created_at"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_created_at_operator"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_banner_sort_order_created_at"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_seller_user_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_phone"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_referral_link_product_id"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_referral_link_seller_id"`)
  }
}

