import { MigrationInterface, QueryRunner } from "typeorm"

/**
 * Migration to add missing indexes on foreign key columns
 * These indexes significantly improve JOIN performance and query speed
 * Generated from database analysis script
 */
export class AddMissingForeignKeyIndexes1769000000000
  implements MigrationInterface
{
  name = "AddMissingForeignKeyIndexes1769000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ===== OPERATOR TABLE =====
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_operator_userId" 
      ON "operator" ("userId")
    `)

    // ===== ORDER TABLE =====
    // Critical for order queries filtering by delivery man
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_assignedDeliveryManId" 
      ON "order" ("assignedDeliveryManId")
    `)

    // Critical for order queries filtering by client
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_clientId" 
      ON "order" ("clientId")
    `)

    // ===== ORDER ITEM PROPERTY TABLE =====
    // Important for order item property lookups
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_property_orderItemId" 
      ON "order_item_property" ("orderItemId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_property_valueId" 
      ON "order_item_property" ("valueId")
    `)

    // ===== ORDER LOGS TABLE =====
    // Important for filtering logs by user
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_logs_by_user_id" 
      ON "order_logs" ("by_user_id")
    `)

    // ===== PRODUCT PROPERTY VALUE TABLE =====
    // Critical for product property queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_property_value_propertyId" 
      ON "product_property_value" ("propertyId")
    `)

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_property_value_valueId" 
      ON "product_property_value" ("valueId")
    `)

    // ===== PRODUCTS TABLE =====
    // Critical for category-based product queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_categoryId" 
      ON "products" ("categoryId")
    `)

    // Critical for subcategory-based product queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_subcategoryId" 
      ON "products" ("subcategoryId")
    `)

    // ===== PROPERTY TABLE =====
    // Important for property queries by subcategory
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_subcategoryId" 
      ON "property" ("subcategoryId")
    `)

    // ===== PROPERTY TRANSLATION TABLE =====
    // Important for multilingual property queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_translation_propertyId" 
      ON "property_translation" ("propertyId")
    `)

    // ===== PROPERTY VALUE TABLE =====
    // Important for property value lookups
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_value_propertyId" 
      ON "property_value" ("propertyId")
    `)

    // ===== PROPERTY VALUE TRANSLATION TABLE =====
    // Important for multilingual property value queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_value_translation_propertyValueId" 
      ON "property_value_translation" ("propertyValueId")
    `)

    // ===== SLIDER ITEM TABLE =====
    // Important for slider queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_slider_item_productId" 
      ON "slider_item" ("productId")
    `)

    // ===== SUBCATEGORY TRANSLATION TABLE =====
    // Important for multilingual subcategory queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_subcategory_translation_subcategoryId" 
      ON "subcategory_translation" ("subcategoryId")
    `)

    // ===== TRANSACTIONS TABLE =====
    // Critical for seller transaction queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_transactions_sellerId" 
      ON "transactions" ("sellerId")
    `)

    // ===== WITHDRAW REQUESTS TABLE =====
    // Important for seller withdraw request queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_withdraw_requests_sellerId" 
      ON "withdraw_requests" ("sellerId")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes in reverse order
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_withdraw_requests_sellerId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_transactions_sellerId"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_subcategory_translation_subcategoryId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_slider_item_productId"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_property_value_translation_propertyValueId"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_property_value_propertyId"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_property_translation_propertyId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_property_subcategoryId"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_products_subcategoryId"`)
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_products_categoryId"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_product_property_value_valueId"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_product_property_value_propertyId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_logs_by_user_id"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_item_property_valueId"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_item_property_orderItemId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_order_clientId"`)
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_order_assignedDeliveryManId"`
    )
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_operator_userId"`)
  }
}


