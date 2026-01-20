import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateOrderLogsTable1765009000000 implements MigrationInterface {
  name = "CreateOrderLogsTable1765009000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'order_logs_source_enum'
        ) THEN
          CREATE TYPE "public"."order_logs_source_enum" AS ENUM ('system', 'user');
        END IF;
      END
      $$;
    `)

    const hasTable = await queryRunner.hasTable("order_logs")

    if (!hasTable) {
      await queryRunner.query(`
        CREATE TABLE "order_logs" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "orderId" character varying(255) NOT NULL,
          "source" "public"."order_logs_source_enum" NOT NULL DEFAULT 'system',
          "category" character varying(120) NOT NULL,
          "action" jsonb,
          "message" text,
          "diff" jsonb,
          "by_user_id" uuid,
          "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
          CONSTRAINT "PK_order_logs_id" PRIMARY KEY ("id")
        )
      `)

      await queryRunner.query(`
        CREATE INDEX "IDX_ORDER_LOGS_ORDER_ID_CREATED_AT"
        ON "order_logs" ("orderId", "createdAt")
      `)
    } else {
      const hasByUserColumn = await queryRunner.hasColumn(
        "order_logs",
        "by_user_id"
      )
      if (!hasByUserColumn) {
        await queryRunner.query(
          `ALTER TABLE "order_logs" ADD COLUMN "by_user_id" uuid`
        )
      }
      const sourceColumn = await queryRunner.query(`
        SELECT data_type
        FROM information_schema.columns
        WHERE table_name = 'order_logs'
          AND column_name = 'source'
      `)

      if (!sourceColumn.length || sourceColumn[0].data_type !== "USER-DEFINED") {
        await queryRunner.query(`
          ALTER TABLE "order_logs"
          ALTER COLUMN "source" TYPE "public"."order_logs_source_enum"
          USING "source"::"public"."order_logs_source_enum"
        `)
      }
    }

    const fkExists = await queryRunner.query(`
      SELECT
        1
      FROM information_schema.table_constraints tc
      WHERE tc.constraint_name = 'FK_order_logs_by_user'
        AND tc.table_name = 'order_logs'
    `)

    if (!fkExists.length) {
      await queryRunner.query(`
        ALTER TABLE "order_logs"
        ADD CONSTRAINT "FK_order_logs_by_user"
        FOREIGN KEY ("by_user_id") REFERENCES "user"("id")
        ON DELETE SET NULL ON UPDATE NO ACTION
      `)
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tableExists = await queryRunner.hasTable("order_logs")

    if (tableExists) {
      await queryRunner.query(`
        ALTER TABLE "order_logs"
        DROP CONSTRAINT IF EXISTS "FK_order_logs_by_user"
      `)

      await queryRunner.query(`DROP TABLE "order_logs"`)
    }

    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'order_logs_source_enum'
        ) THEN
          DROP TYPE "public"."order_logs_source_enum";
        END IF;
      END
      $$;
    `)
  }
}

