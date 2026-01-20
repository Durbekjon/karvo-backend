import { MigrationInterface, QueryRunner } from "typeorm"

export class UpdateOrderStatusEnum1758001000000 implements MigrationInterface {
  name = "UpdateOrderStatusEnum1758001000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1) Create the new enum with English lowercase values
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum_new" AS ENUM('new','pending','delivering','delivered','rejected')`
    )

    // 2) Drop default to avoid casting conflicts
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" DROP DEFAULT`
    )

    // 3) Convert the column to the new enum, remapping existing Uzbek values
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" TYPE "public"."order_status_enum_new"
       USING (
         CASE ("status"::text)
           WHEN 'Qabul qilindi' THEN 'new'
           WHEN 'Tayyorlanmoqda' THEN 'pending'
           WHEN 'Jarayonda' THEN 'pending'
           WHEN 'Yetkazilmoqda' THEN 'delivering'
           WHEN 'Yetkazildi' THEN 'delivered'
           WHEN 'Topshirilgan' THEN 'delivered'
           WHEN 'Bekor qilindi' THEN 'rejected'
           ELSE 'new'
         END
       )::"public"."order_status_enum_new"`
    )

    // 4) Drop old type and rename new type to old name
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`)
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum_new" RENAME TO "order_status_enum"`
    )

    // 5) Set new default
    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" SET DEFAULT 'new'::"public"."order_status_enum"`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Recreate the original Uzbek enum and map values back
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum_old" AS ENUM('Qabul qilindi','Tayyorlanmoqda','Jarayonda','Yetkazilmoqda','Yetkazildi','Topshirilgan','Bekor qilindi')`
    )

    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" DROP DEFAULT`
    )

    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" TYPE "public"."order_status_enum_old"
       USING (
         CASE ("status"::text)
           WHEN 'new' THEN 'Qabul qilindi'
           WHEN 'pending' THEN 'Tayyorlanmoqda'
           WHEN 'delivering' THEN 'Yetkazilmoqda'
           WHEN 'delivered' THEN 'Yetkazildi'
           WHEN 'rejected' THEN 'Bekor qilindi'
           ELSE 'Qabul qilindi'
         END
       )::"public"."order_status_enum_old"`
    )

    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`)
    await queryRunner.query(
      `ALTER TYPE "public"."order_status_enum_old" RENAME TO "order_status_enum"`
    )

    await queryRunner.query(
      `ALTER TABLE "order" ALTER COLUMN "status" SET DEFAULT 'Qabul qilindi'::"public"."order_status_enum"`
    )
  }
}
