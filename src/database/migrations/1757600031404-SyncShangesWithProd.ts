import { MigrationInterface, QueryRunner } from "typeorm"

export class SyncShangesWithProd1757600031404 implements MigrationInterface {
  name = "SyncShangesWithProd1757600031404"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if transactions_category_enum exists before creating
    const transactionsCategoryEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'transactions_category_enum'
    `)
    if (transactionsCategoryEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."transactions_category_enum" AS ENUM('kirim', 'chiqim')`
      )
    }

    // Check if transactions table exists before creating
    const transactionsTableExists = await queryRunner.hasTable("transactions")
    if (!transactionsTableExists) {
      await queryRunner.query(
        `CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "amount" bigint NOT NULL, "category" "public"."transactions_category_enum" NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "sellerId" uuid NOT NULL, CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`
      )
    }

    // Check if index exists before creating
    const transactionsIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_7b21baf3f27b34e98c06959728'
    `)
    if (transactionsIndexExists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_7b21baf3f27b34e98c06959728" ON "transactions" ("category") `
      )
    }

    // Check if withdraw_requests_status_enum exists before creating
    const withdrawRequestsStatusEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'withdraw_requests_status_enum'
    `)
    if (withdrawRequestsStatusEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."withdraw_requests_status_enum" AS ENUM('pending', 'completed', 'rejected')`
      )
    }

    // Check if withdraw_requests table exists before creating
    const withdrawRequestsTableExists = await queryRunner.hasTable("withdraw_requests")
    if (!withdrawRequestsTableExists) {
      await queryRunner.query(
        `CREATE TABLE "withdraw_requests" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cardNumber" character varying(16) NOT NULL, "amount" bigint NOT NULL, "status" "public"."withdraw_requests_status_enum" NOT NULL DEFAULT 'pending', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "sellerId" uuid NOT NULL, CONSTRAINT "PK_2dfe600c271c8d99162ef7dddbf" PRIMARY KEY ("id"))`
      )
    }

    // Check if indexes exist before creating
    const withdrawRequestsIndex1Exists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_35f3de449aefe05d44c618f873'
    `)
    if (withdrawRequestsIndex1Exists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_35f3de449aefe05d44c618f873" ON "withdraw_requests" ("cardNumber") `
      )
    }

    const withdrawRequestsIndex2Exists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_d66ed80815f716c579087143d5'
    `)
    if (withdrawRequestsIndex2Exists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_d66ed80815f716c579087143d5" ON "withdraw_requests" ("status") `
      )
    }

    // Check if contest_participants table exists before creating
    const contestParticipantsTableExists = await queryRunner.hasTable("contest_participants")
    if (!contestParticipantsTableExists) {
      await queryRunner.query(
        `CREATE TABLE "contest_participants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "contestId" uuid NOT NULL, "sellerId" uuid NOT NULL, "salesCount" integer NOT NULL DEFAULT '0', "totalSalesAmount" numeric(10,2) NOT NULL DEFAULT '0', "position" integer, "isWinner" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_aa049e7b688ddb700cc10895714" PRIMARY KEY ("id"))`
      )
    }

    // Check if unique index exists before creating
    const contestParticipantsIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_c3f5c5f4b22166e7b17e1f3a64'
    `)
    if (contestParticipantsIndexExists.length === 0) {
      await queryRunner.query(
        `CREATE UNIQUE INDEX "IDX_c3f5c5f4b22166e7b17e1f3a64" ON "contest_participants" ("contestId", "sellerId") `
      )
    }

    // Check if banners table exists before creating
    const bannersTableExists = await queryRunner.hasTable("banners")
    if (!bannersTableExists) {
      await queryRunner.query(
        `CREATE TABLE "banners" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "url" text, "desktopImageUrl" text, "tabletImageUrl" text, "mobileImageUrl" text, "sortOrder" integer NOT NULL DEFAULT '0', "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e9b186b959296fcb940790d31c3" PRIMARY KEY ("id"))`
      )
    }

    // Check if banner indexes exist before creating
    const bannersIndex1Exists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_BANNERS_SORT_ORDER'
    `)
    if (bannersIndex1Exists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_BANNERS_SORT_ORDER" ON "banners" ("sortOrder") `
      )
    }

    const bannersIndex2Exists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_BANNERS_ACTIVE_CREATED'
    `)
    if (bannersIndex2Exists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_BANNERS_ACTIVE_CREATED" ON "banners" ("isActive", "createdAt") `
      )
    }

    // Update products column types (ALTER COLUMN TYPE is safe to run multiple times with same type)
    const productsTable = await queryRunner.getTable("products")
    if (productsTable) {
      const priceColumn = productsTable.findColumnByName("price")
      if (priceColumn && (priceColumn.type !== "numeric" || priceColumn.precision !== 15 || priceColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "price" TYPE numeric(15,2)`
        )
      }

      const discountPriceColumn = productsTable.findColumnByName("discountPrice")
      if (discountPriceColumn && (discountPriceColumn.type !== "numeric" || discountPriceColumn.precision !== 15 || discountPriceColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "discountPrice" TYPE numeric(15,2)`
        )
      }

      const commissionAmountColumn = productsTable.findColumnByName("commissionAmount")
      if (commissionAmountColumn && (commissionAmountColumn.type !== "numeric" || commissionAmountColumn.precision !== 15 || commissionAmountColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "commissionAmount" TYPE numeric(15,2)`
        )
      }

      const maxDiscountColumn = productsTable.findColumnByName("maxDiscountFromCommission")
      if (maxDiscountColumn && (maxDiscountColumn.type !== "numeric" || maxDiscountColumn.precision !== 15 || maxDiscountColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "maxDiscountFromCommission" TYPE numeric(15,2)`
        )
      }
    }

    // Handle news_v3_translations_lang_enum update - check if enum exists first
    const newsV3TranslationsTableExists = await queryRunner.hasTable("news_v3_translations")
    if (newsV3TranslationsTableExists) {
      const newsLangEnumExists = await queryRunner.query(`
        SELECT 1 FROM pg_type WHERE typname = 'news_v3_translations_lang_enum'
      `)
      
      if (newsLangEnumExists.length > 0) {
        // Enum exists, check if it needs to be updated
        const enumValues = await queryRunner.query(`
          SELECT enumlabel FROM pg_enum 
          WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'news_v3_translations_lang_enum')
          ORDER BY enumsortorder
        `)
        const currentValues = enumValues.map((v: any) => v.enumlabel)
        const targetValues = ['all', 'uz', 'ru', 'en', 'UZ']
        
        // Check if enum values match target values
        const valuesMatch = currentValues.length === targetValues.length && 
          currentValues.every((val: string) => targetValues.includes(val))
        
        if (!valuesMatch) {
          // Rename existing enum
          await queryRunner.query(
            `ALTER TYPE "public"."news_v3_translations_lang_enum" RENAME TO "news_v3_translations_lang_enum_old"`
          )
          // Create new enum with target values
          await queryRunner.query(
            `CREATE TYPE "public"."news_v3_translations_lang_enum" AS ENUM('all', 'uz', 'ru', 'en', 'UZ')`
          )
          // Update column to use new enum
          await queryRunner.query(
            `ALTER TABLE "news_v3_translations" ALTER COLUMN "lang" TYPE "public"."news_v3_translations_lang_enum" USING "lang"::"text"::"public"."news_v3_translations_lang_enum"`
          )
          // Drop old enum
          await queryRunner.query(
            `DROP TYPE "public"."news_v3_translations_lang_enum_old"`
          )
        }
      } else {
        // Enum doesn't exist, check if column exists and what type it is
        const newsV3TranslationsTable = await queryRunner.getTable("news_v3_translations")
        if (newsV3TranslationsTable) {
          const langColumn = newsV3TranslationsTable.findColumnByName("lang")
          if (langColumn) {
            // Create the enum and update the column
            await queryRunner.query(
              `CREATE TYPE "public"."news_v3_translations_lang_enum" AS ENUM('all', 'uz', 'ru', 'en', 'UZ')`
            )
            await queryRunner.query(
              `ALTER TABLE "news_v3_translations" ALTER COLUMN "lang" TYPE "public"."news_v3_translations_lang_enum" USING "lang"::"text"::"public"."news_v3_translations_lang_enum"`
            )
          }
        }
      }
    }

    // Check if foreign key constraints exist before adding
    if (transactionsTableExists) {
      const fk1Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'transactions' AND constraint_name = 'FK_5848e57fcb8971eeb768c3a6b44'
      `)
      if (fk1Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "transactions" ADD CONSTRAINT "FK_5848e57fcb8971eeb768c3a6b44" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }
    }

    if (withdrawRequestsTableExists) {
      const fk2Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'withdraw_requests' AND constraint_name = 'FK_e5d27a9d9ec5e0732aea29db869'
      `)
      if (fk2Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "withdraw_requests" ADD CONSTRAINT "FK_e5d27a9d9ec5e0732aea29db869" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }
    }

    if (contestParticipantsTableExists) {
      const fk3Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'contest_participants' AND constraint_name = 'FK_02ac00fdd7fdb807b609c3e92ff'
      `)
      if (fk3Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "contest_participants" ADD CONSTRAINT "FK_02ac00fdd7fdb807b609c3e92ff" FOREIGN KEY ("contestId") REFERENCES "contests"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }

      const fk4Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'contest_participants' AND constraint_name = 'FK_0e519206f1aef27e89eaebd6fd5'
      `)
      if (fk4Exists.length === 0) {
        await queryRunner.query(
          `ALTER TABLE "contest_participants" ADD CONSTRAINT "FK_0e519206f1aef27e89eaebd6fd5" FOREIGN KEY ("sellerId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints if they exist
    const contestParticipantsTableExists = await queryRunner.hasTable("contest_participants")
    if (contestParticipantsTableExists) {
      const fk4Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'contest_participants' AND constraint_name = 'FK_0e519206f1aef27e89eaebd6fd5'
      `)
      if (fk4Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "contest_participants" DROP CONSTRAINT "FK_0e519206f1aef27e89eaebd6fd5"`
        )
      }

      const fk3Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'contest_participants' AND constraint_name = 'FK_02ac00fdd7fdb807b609c3e92ff'
      `)
      if (fk3Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "contest_participants" DROP CONSTRAINT "FK_02ac00fdd7fdb807b609c3e92ff"`
        )
      }
    }

    const withdrawRequestsTableExists = await queryRunner.hasTable("withdraw_requests")
    if (withdrawRequestsTableExists) {
      const fk2Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'withdraw_requests' AND constraint_name = 'FK_e5d27a9d9ec5e0732aea29db869'
      `)
      if (fk2Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "withdraw_requests" DROP CONSTRAINT "FK_e5d27a9d9ec5e0732aea29db869"`
        )
      }
    }

    const transactionsTableExists = await queryRunner.hasTable("transactions")
    if (transactionsTableExists) {
      const fk1Exists = await queryRunner.query(`
        SELECT constraint_name 
        FROM information_schema.table_constraints 
        WHERE table_name = 'transactions' AND constraint_name = 'FK_5848e57fcb8971eeb768c3a6b44'
      `)
      if (fk1Exists.length > 0) {
        await queryRunner.query(
          `ALTER TABLE "transactions" DROP CONSTRAINT "FK_5848e57fcb8971eeb768c3a6b44"`
        )
      }
    }

    // Revert news_v3_translations_lang_enum changes
    const newsV3TranslationsTableExists = await queryRunner.hasTable("news_v3_translations")
    if (newsV3TranslationsTableExists) {
      const newsLangEnumExists = await queryRunner.query(`
        SELECT 1 FROM pg_type WHERE typname = 'news_v3_translations_lang_enum'
      `)
      
      if (newsLangEnumExists.length > 0) {
        // Check if enum_old already exists
        const enumOldExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'news_v3_translations_lang_enum_old'
        `)
        
        if (enumOldExists.length === 0) {
          await queryRunner.query(
            `CREATE TYPE "public"."news_v3_translations_lang_enum_old" AS ENUM('uz', 'ru', 'en', 'UZ')`
          )
        }
        
        await queryRunner.query(
          `ALTER TABLE "news_v3_translations" ALTER COLUMN "lang" TYPE "public"."news_v3_translations_lang_enum_old" USING "lang"::"text"::"public"."news_v3_translations_lang_enum_old"`
        )
        await queryRunner.query(
          `DROP TYPE "public"."news_v3_translations_lang_enum"`
        )
        await queryRunner.query(
          `ALTER TYPE "public"."news_v3_translations_lang_enum_old" RENAME TO "news_v3_translations_lang_enum"`
        )
      }
    }

    // Revert products column types
    const productsTable = await queryRunner.getTable("products")
    if (productsTable) {
      const maxDiscountColumn = productsTable.findColumnByName("maxDiscountFromCommission")
      if (maxDiscountColumn && (maxDiscountColumn.type !== "numeric" || maxDiscountColumn.precision !== 10 || maxDiscountColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "maxDiscountFromCommission" TYPE numeric(10,2)`
        )
      }

      const commissionAmountColumn = productsTable.findColumnByName("commissionAmount")
      if (commissionAmountColumn && (commissionAmountColumn.type !== "numeric" || commissionAmountColumn.precision !== 10 || commissionAmountColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "commissionAmount" TYPE numeric(10,2)`
        )
      }

      const discountPriceColumn = productsTable.findColumnByName("discountPrice")
      if (discountPriceColumn && (discountPriceColumn.type !== "numeric" || discountPriceColumn.precision !== 10 || discountPriceColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "discountPrice" TYPE numeric(10,2)`
        )
      }

      const priceColumn = productsTable.findColumnByName("price")
      if (priceColumn && (priceColumn.type !== "numeric" || priceColumn.precision !== 10 || priceColumn.scale !== 2)) {
        await queryRunner.query(
          `ALTER TABLE "products" ALTER COLUMN "price" TYPE numeric(10,2)`
        )
      }
    }

    // Drop banners table and indexes
    const bannersTableExists = await queryRunner.hasTable("banners")
    if (bannersTableExists) {
      const bannersIndex2Exists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_BANNERS_ACTIVE_CREATED'
      `)
      if (bannersIndex2Exists.length > 0) {
        await queryRunner.query(`DROP INDEX "public"."IDX_BANNERS_ACTIVE_CREATED"`)
      }

      const bannersIndex1Exists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_BANNERS_SORT_ORDER'
      `)
      if (bannersIndex1Exists.length > 0) {
        await queryRunner.query(`DROP INDEX "public"."IDX_BANNERS_SORT_ORDER"`)
      }

      await queryRunner.query(`DROP TABLE "banners"`)
    }

    // Drop contest_participants table and indexes
    if (contestParticipantsTableExists) {
      const contestParticipantsIndexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_c3f5c5f4b22166e7b17e1f3a64'
      `)
      if (contestParticipantsIndexExists.length > 0) {
        await queryRunner.query(
          `DROP INDEX "public"."IDX_c3f5c5f4b22166e7b17e1f3a64"`
        )
      }
      await queryRunner.query(`DROP TABLE "contest_participants"`)
    }

    // Drop withdraw_requests table and indexes
    if (withdrawRequestsTableExists) {
      const withdrawRequestsIndex2Exists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_d66ed80815f716c579087143d5'
      `)
      if (withdrawRequestsIndex2Exists.length > 0) {
        await queryRunner.query(
          `DROP INDEX "public"."IDX_d66ed80815f716c579087143d5"`
        )
      }

      const withdrawRequestsIndex1Exists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_35f3de449aefe05d44c618f873'
      `)
      if (withdrawRequestsIndex1Exists.length > 0) {
        await queryRunner.query(
          `DROP INDEX "public"."IDX_35f3de449aefe05d44c618f873"`
        )
      }

      await queryRunner.query(`DROP TABLE "withdraw_requests"`)
    }

    // Drop withdraw_requests_status_enum if it exists
    const withdrawRequestsStatusEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'withdraw_requests_status_enum'
    `)
    if (withdrawRequestsStatusEnumExists.length > 0) {
      await queryRunner.query(
        `DROP TYPE "public"."withdraw_requests_status_enum"`
      )
    }

    // Drop transactions table and indexes
    if (transactionsTableExists) {
      const transactionsIndexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_7b21baf3f27b34e98c06959728'
      `)
      if (transactionsIndexExists.length > 0) {
        await queryRunner.query(
          `DROP INDEX "public"."IDX_7b21baf3f27b34e98c06959728"`
        )
      }
      await queryRunner.query(`DROP TABLE "transactions"`)
    }

    // Drop transactions_category_enum if it exists
    const transactionsCategoryEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'transactions_category_enum'
    `)
    if (transactionsCategoryEnumExists.length > 0) {
      await queryRunner.query(`DROP TYPE "public"."transactions_category_enum"`)
    }
  }
}
