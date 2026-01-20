import { MigrationInterface, QueryRunner } from "typeorm"

/**
 * Adds missing indexes on foreign key columns to speed up common joins and filters.
 * Recreates the previously removed index migration.
 */
export class AddMissingForeignKeyIndexes1770000000000
  implements MigrationInterface
{
  name = "AddMissingForeignKeyIndexes1770000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Operator
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_operator_userId"
      ON "operator" ("userId")
    `)

    // Order
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_assignedDeliveryManId"
      ON "order" ("assignedDeliveryManId")
    `)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_clientId"
      ON "order" ("clientId")
    `)

    // Order item property
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_property_orderItemId"
      ON "order_item_property" ("orderItemId")
    `)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_item_property_valueId"
      ON "order_item_property" ("valueId")
    `)

    // Order logs
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_order_logs_by_user_id"
      ON "order_logs" ("by_user_id")
    `)

    // Product property value
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_property_value_propertyId"
      ON "product_property_value" ("propertyId")
    `)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_product_property_value_valueId"
      ON "product_property_value" ("valueId")
    `)

    // Products
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_categoryId"
      ON "products" ("categoryId")
    `)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_products_subcategoryId"
      ON "products" ("subcategoryId")
    `)

    // Property
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_subcategoryId"
      ON "property" ("subcategoryId")
    `)

    // Property translation
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_translation_propertyId"
      ON "property_translation" ("propertyId")
    `)

    // Property value
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_value_propertyId"
      ON "property_value" ("propertyId")
    `)

    // Property value translation
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_property_value_translation_propertyValueId"
      ON "property_value_translation" ("propertyValueId")
    `)

    // Slider item
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_slider_item_productId"
      ON "slider_item" ("productId")
    `)

    // Subcategory translation
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_subcategory_translation_subcategoryId"
      ON "subcategory_translation" ("subcategoryId")
    `)

    // Transactions
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_transactions_sellerId"
      ON "transactions" ("sellerId")
    `)

    // Withdraw requests
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_withdraw_requests_sellerId"
      ON "withdraw_requests" ("sellerId")
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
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
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_property_subcategoryId"`
    )
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_products_subcategoryId"`
    )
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

