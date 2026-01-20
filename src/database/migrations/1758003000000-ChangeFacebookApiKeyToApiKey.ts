import { MigrationInterface, QueryRunner } from "typeorm"

export class ChangeFacebookApiKeyToApiKey1758003000000
  implements MigrationInterface
{
  name = "ChangeFacebookApiKeyToApiKey1758003000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("seller")
    if (!table) {
      console.log("Seller table does not exist. Skipping migration.")
      return
    }

    const hasFacebookApiKey = table.findColumnByName("facebookApiKey")
    const hasApiKey = table.findColumnByName("apiKey")

    // Only rename if facebookApiKey exists and apiKey doesn't exist
    if (hasFacebookApiKey && !hasApiKey) {
      // Rename the column from facebookApiKey to apiKey
      await queryRunner.query(
        `ALTER TABLE "seller" RENAME COLUMN "facebookApiKey" TO "apiKey"`
      )

      // Check if constraint already exists before adding
      const constraintExists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'seller' AND constraint_name = 'UQ_seller_apiKey'
      `)
      
      if (constraintExists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "seller" ADD CONSTRAINT "UQ_seller_apiKey" UNIQUE ("apiKey")`
        )
      }
    } else if (!hasApiKey && !hasFacebookApiKey) {
      // If neither column exists, create apiKey directly
      await queryRunner.query(
        `ALTER TABLE "seller" ADD "apiKey" varchar`
      )
      
      // Check if constraint already exists before adding
      const constraintExists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'seller' AND constraint_name = 'UQ_seller_apiKey'
      `)
      
      if (constraintExists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "seller" ADD CONSTRAINT "UQ_seller_apiKey" UNIQUE ("apiKey")`
        )
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("seller")
    if (!table) {
      return
    }

    const hasApiKey = table.findColumnByName("apiKey")
    if (hasApiKey) {
      // Check if constraint exists before dropping
      const constraintExists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'seller' AND constraint_name = 'UQ_seller_apiKey'
      `)
      
      if (constraintExists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "seller" DROP CONSTRAINT "UQ_seller_apiKey"`
        )
      }

      // Rename the column back from apiKey to facebookApiKey
      await queryRunner.query(
        `ALTER TABLE "seller" RENAME COLUMN "apiKey" TO "facebookApiKey"`
      )
    }
  }
}
