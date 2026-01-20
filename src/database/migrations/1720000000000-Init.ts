import { MigrationInterface, QueryRunner } from "typeorm"

export class Init1720000000000 implements MigrationInterface {
  name = "Init1720000000000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if products table exists - if it does, this migration was already run
    const productsTableExists = await queryRunner.hasTable("products")
    if (productsTableExists) {
      console.log("Init migration skipped: products table already exists")
      return
    }

    await queryRunner.query(
      `CREATE TABLE "category_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "name" character varying NOT NULL, "categoryId" uuid, CONSTRAINT "PK_eeafea0891382f348c30a2a6bc2" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "product_property_value" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "productId" uuid, "propertyId" uuid, "valueId" uuid, CONSTRAINT "PK_c9078633179eec10c07ca9ba052" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "product_image" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "url" character varying NOT NULL, "altText" character varying, "sortOrder" integer NOT NULL DEFAULT '0', "productId" uuid, CONSTRAINT "PK_99d98a80f57857d51b5f63c8240" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "product_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "title" character varying NOT NULL, "description" character varying, "productId" uuid, CONSTRAINT "UQ_bfe913b4026b06b00b8d1576769" UNIQUE ("lang", "productId"), CONSTRAINT "PK_62d00fbc92e7a495701d6fee9d5" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."products_status_enum" AS ENUM('available', 'out', 'inactive', 'draft')`
    )
    await queryRunner.query(
      `CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "sku" character varying(50), "price" numeric(10,2) NOT NULL, "discountPrice" numeric(10,2), "quantity" integer NOT NULL DEFAULT '0', "status" "public"."products_status_enum" NOT NULL DEFAULT 'available', "isNew" boolean NOT NULL DEFAULT false, "isPopular" boolean NOT NULL DEFAULT false, "isFeatured" boolean NOT NULL DEFAULT false, "commissionAmount" numeric(10,2) NOT NULL DEFAULT '0', "maxDiscountFromCommission" numeric(10,2) NOT NULL DEFAULT '0', "rating" numeric(2,1) NOT NULL DEFAULT '0', "soldCount" integer NOT NULL DEFAULT '0', "viewCount" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "categoryId" uuid, "subcategoryId" uuid, CONSTRAINT "UQ_c44ac33a05b144dd0d9ddcf9327" UNIQUE ("sku"), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_c44ac33a05b144dd0d9ddcf932" ON "products" ("sku") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_8f8c69d951dbae5c821835a03a" ON "products" ("quantity") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_1846199852a695713b1f8f5e9a" ON "products" ("status") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_3bc954b9e8a3a02e45106cac22" ON "products" ("isNew") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_54887cbf1d452f533082269f5f" ON "products" ("isPopular") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_9e5b46d54cb77570fa51430ef6" ON "products" ("isFeatured") `
    )
    await queryRunner.query(
      `CREATE TABLE "category" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "iconUrl" character varying, CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "subcategory_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "name" character varying NOT NULL, "subcategoryId" uuid, CONSTRAINT "PK_13eb639f6892ce2d56ecf9323cb" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "subcategory" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "categoryId" uuid, CONSTRAINT "PK_5ad0b82340b411f9463c8e9554d" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "property_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "name" character varying NOT NULL, "propertyId" uuid, CONSTRAINT "PK_9ee1ff547d8f98e45816812e784" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."property_inputtype_enum" AS ENUM('DROPDOWN', 'CHECKBOX', 'RADIO', 'TEXT', 'NUMBER', 'SELECT')`
    )
    await queryRunner.query(
      `CREATE TABLE "property" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "inputType" "public"."property_inputtype_enum" NOT NULL, "subcategoryId" uuid, CONSTRAINT "PK_d80743e6191258a5003d5843b4f" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "property_value_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "value" character varying NOT NULL, "propertyValueId" uuid, CONSTRAINT "PK_52142339952a98b330d5ed7fe25" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "property_value" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "propertyId" uuid, CONSTRAINT "PK_eed7747c377bc6dc189aa72bb97" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "cart_item_property" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cartItemId" uuid, "valueId" uuid, CONSTRAINT "PK_5db3b872934eedd23a7d4544f72" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "seller" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "balance" numeric(10,2) NOT NULL DEFAULT '0', "storeName" character varying, "totalSales" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "UQ_af49645e98a3d39bd4f3591b334" UNIQUE ("userId"), CONSTRAINT "REL_af49645e98a3d39bd4f3591b33" UNIQUE ("userId"), CONSTRAINT "PK_36445a9c6e794945a4a4a8d3c9d" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "referral_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "clickCount" integer NOT NULL DEFAULT '0', "discountApplied" numeric NOT NULL DEFAULT '0', "earnedAmount" numeric NOT NULL DEFAULT '0', "paidAmount" numeric NOT NULL DEFAULT '0', "title" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "productId" uuid, "sellerId" uuid, CONSTRAINT "PK_e154c9aeb5f7920397e688b3790" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "cart_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "quantity" integer NOT NULL, "price" numeric(10,2) NOT NULL, "lastModified" TIMESTAMP NOT NULL DEFAULT now(), "deleted" boolean NOT NULL DEFAULT false, "cartId" uuid, "productId" uuid, "referralLinkId" uuid, CONSTRAINT "PK_bd94725aa84f8cf37632bcde997" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "cart" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "totalPrice" numeric(10,2) NOT NULL DEFAULT '0', "promoCode" character varying(50), "discountAmount" numeric(10,2) NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "clientId" uuid, CONSTRAINT "REL_4355dbbef8931576d9e362d4ae" UNIQUE ("clientId"), CONSTRAINT "PK_c524ec48751b9b5bcfbf6e59be7" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "order_item_property" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "orderItemId" uuid, "valueId" uuid, CONSTRAINT "PK_61f30b791a0e5a0acd23ac8b36c" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "order_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "quantity" integer NOT NULL, "price" numeric(10,2) NOT NULL, "subtotal" numeric(10,2) NOT NULL, "orderId" uuid, "productId" uuid, "referralLinkId" uuid, CONSTRAINT "PK_d01158fe15b1ead5c26fd7f4e90" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_646bf9ece6f45dbe41c203e06e" ON "order_item" ("orderId") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_6520bbbcff8e5ce9db9abe8e2c" ON "order_item" ("referralLinkId") `
    )
    await queryRunner.query(
      `CREATE TYPE "public"."addresses_type_enum" AS ENUM('home', 'office', 'other')`
    )
    await queryRunner.query(
      `CREATE TABLE "addresses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "city" character varying(128) NOT NULL, "district" character varying(128), "street" character varying(256), "postalCode" character varying(20), "phone" character varying(20), "recipientName" character varying(100), "notes" text, "isPrimary" boolean NOT NULL DEFAULT false, "isActive" boolean NOT NULL DEFAULT true, "type" "public"."addresses_type_enum" NOT NULL DEFAULT 'home', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "clientId" uuid, CONSTRAINT "PK_745d8f43d3af10ab8247465e450" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_ae1b6a2290ac79ac41dff9aa57" ON "addresses" ("clientId") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_1d330f492f2c7cde2746739ae8" ON "addresses" ("isPrimary") `
    )
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('Qabul qilindi', 'Tayyorlanmoqda', 'Jarayonda', 'Yetkazilmoqda', 'Yetkazildi', 'Topshirilgan', 'Bekor qilindi')`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."order_paymentmethod_enum" AS ENUM('cash', 'card', 'online')`
    )
    await queryRunner.query(
      `CREATE TABLE "order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "orderNumber" character varying(50), "status" "public"."order_status_enum" NOT NULL DEFAULT 'Qabul qilindi', "totalPrice" numeric NOT NULL, "deliveryPrice" numeric(10,2) NOT NULL DEFAULT '0', "discountAmount" numeric(10,2) NOT NULL DEFAULT '0', "notes" text, "deliveryTime" TIMESTAMP, "paymentMethod" "public"."order_paymentmethod_enum" NOT NULL DEFAULT 'cash', "isPaid" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "clientId" uuid NOT NULL, "assignedOperatorId" uuid, "deliveryAddressId" uuid, CONSTRAINT "UQ_4e9f8dd16ec084bca97b3262edb" UNIQUE ("orderNumber"), CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_4e9f8dd16ec084bca97b3262ed" ON "order" ("orderNumber") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_7a9573d6a1fb982772a9123320" ON "order" ("status") `
    )
    await queryRunner.query(
      `CREATE TYPE "public"."client_gender_enum" AS ENUM('male', 'female')`
    )
    await queryRunner.query(
      `CREATE TABLE "client" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "defaultAddress" character varying(500), "secondaryPhone" character varying(20), "email" character varying(100), "birthDate" date, "gender" "public"."client_gender_enum", "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "UQ_ad3b4bf8dd18a1d467c5c0fc13a" UNIQUE ("userId"), CONSTRAINT "REL_ad3b4bf8dd18a1d467c5c0fc13" UNIQUE ("userId"), CONSTRAINT "PK_96da49381769303a6515a8785c7" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "system_users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "password" character varying(255) NOT NULL, "lastLoginAt" TIMESTAMP, "lastLoginIp" character varying(45), "failedLoginAttempts" integer NOT NULL DEFAULT '0', "lockedUntil" TIMESTAMP, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_4bebfb43c67ff240e666ef977b" UNIQUE ("userId"), CONSTRAINT "PK_cd8917a46de98ec75f9197911c0" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."user_role_enum" AS ENUM('operator', 'client', 'seller', 'delivery', 'manager', 'admin')`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."user_status_enum" AS ENUM('guest', 'auth')`
    )
    await queryRunner.query(
      `CREATE TABLE "user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying(20) NOT NULL, "name" character varying(100) NOT NULL, "role" "public"."user_role_enum" NOT NULL DEFAULT 'client', "status" "public"."user_status_enum" NOT NULL DEFAULT 'guest', "telegramId" character varying(50), "password" character varying(255), "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8e1f623798118e629b46a9e6299" UNIQUE ("phone"), CONSTRAINT "UQ_6758e6c1db84e6f7e711f8021f5" UNIQUE ("telegramId"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "slider_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "desktopImage" character varying, "tabletImage" character varying, "mobileImage" character varying, "title" character varying, "subtitle" character varying, "linkUrl" character varying, "sortOrder" integer NOT NULL DEFAULT '0', "productId" uuid, CONSTRAINT "PK_59f5923ba9b1c9f91e34a4e575e" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "news_translation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, "title" character varying NOT NULL, "description" text NOT NULL, "newsId" uuid, CONSTRAINT "PK_7c332d415ea0fafe4cdb4de581a" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TYPE "public"."news_status_enum" AS ENUM('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED')`
    )
    await queryRunner.query(
      `CREATE TABLE "news" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "imageUrl" character varying, "status" "public"."news_status_enum" NOT NULL DEFAULT 'DRAFT', "publishedAt" TIMESTAMP, "scheduledAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_378f75b661b3564e1543256106" ON "news" ("status") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_7a6a11649889b1d6b6c0a75e5d" ON "news" ("publishedAt") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_5cebfe5911e6c83aaeeea8f54b" ON "news" ("scheduledAt") `
    )
    await queryRunner.query(
      `CREATE TABLE "lang" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "lang" character varying NOT NULL, CONSTRAINT "UQ_5e98d53b1f1338cefdf3c0ec971" UNIQUE ("lang"), CONSTRAINT "PK_1c6b76e1e18ad677569858be1c9" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(
      `CREATE TABLE "subcategory_properties_property" ("subcategoryId" uuid NOT NULL, "propertyId" uuid NOT NULL, CONSTRAINT "PK_89ec4957cad151b57aecf85b15e" PRIMARY KEY ("subcategoryId", "propertyId"))`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_06fb090af59d18c8c5cc5308e8" ON "subcategory_properties_property" ("subcategoryId") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_3a4c7675e9b9017456a6a615fe" ON "subcategory_properties_property" ("propertyId") `
    )
    await queryRunner.query(
      `ALTER TABLE "category_translation" ADD CONSTRAINT "FK_63e1ac2bf59c85a5d5a5322c637" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" ADD CONSTRAINT "FK_f280af5ac089e49b6b69437231c" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" ADD CONSTRAINT "FK_f2719d0128b133171957a4a2d5f" FOREIGN KEY ("propertyId") REFERENCES "property"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" ADD CONSTRAINT "FK_3bbcc2b7dc7522f18dc15280455" FOREIGN KEY ("valueId") REFERENCES "property_value"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "product_image" ADD CONSTRAINT "FK_40ca0cd115ef1ff35351bed8da2" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "product_translation" ADD CONSTRAINT "FK_77562fa6f960ba7268ff8e306f3" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "products" ADD CONSTRAINT "FK_ff56834e735fa78a15d0cf21926" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE SET NULL ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "products" ADD CONSTRAINT "FK_7527f75cb36bea4b7f2b86f7d1d" FOREIGN KEY ("subcategoryId") REFERENCES "subcategory"("id") ON DELETE SET NULL ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory_translation" ADD CONSTRAINT "FK_5fc85eedf8e7037dca58cedd194" FOREIGN KEY ("subcategoryId") REFERENCES "subcategory"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory" ADD CONSTRAINT "FK_3fc84b9483bdd736f728dbf95b2" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "property_translation" ADD CONSTRAINT "FK_6dc0838054cb6cc2b4c4a11e7db" FOREIGN KEY ("propertyId") REFERENCES "property"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "property" ADD CONSTRAINT "FK_61d1e89f9c925575bec8cb5a1f1" FOREIGN KEY ("subcategoryId") REFERENCES "subcategory"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "property_value_translation" ADD CONSTRAINT "FK_fbd660d0482fed1966b2716ffec" FOREIGN KEY ("propertyValueId") REFERENCES "property_value"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "property_value" ADD CONSTRAINT "FK_f8cd076819a0662ceb2d313930a" FOREIGN KEY ("propertyId") REFERENCES "property"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item_property" ADD CONSTRAINT "FK_c68a2e229d3cad28cff8292d651" FOREIGN KEY ("cartItemId") REFERENCES "cart_item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item_property" ADD CONSTRAINT "FK_9172152ddc39f3c12e42b2a3abf" FOREIGN KEY ("valueId") REFERENCES "property_value"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "seller" ADD CONSTRAINT "FK_af49645e98a3d39bd4f3591b334" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "referral_link" ADD CONSTRAINT "FK_c37c5a9c003aff1c8255772fb04" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "referral_link" ADD CONSTRAINT "FK_3d4177f1052de66d9a0e6662914" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_29e590514f9941296f3a2440d39" FOREIGN KEY ("cartId") REFERENCES "cart"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_75db0de134fe0f9fe9e4591b7bf" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" ADD CONSTRAINT "FK_6fddea56d2e542b72c932d394eb" FOREIGN KEY ("referralLinkId") REFERENCES "referral_link"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "cart" ADD CONSTRAINT "FK_4355dbbef8931576d9e362d4ae1" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item_property" ADD CONSTRAINT "FK_c4b5c49ca46f915827ac133fcb3" FOREIGN KEY ("orderItemId") REFERENCES "order_item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item_property" ADD CONSTRAINT "FK_307e9101a971fcac8fdbb3d68db" FOREIGN KEY ("valueId") REFERENCES "property_value"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" ADD CONSTRAINT "FK_646bf9ece6f45dbe41c203e06e0" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" ADD CONSTRAINT "FK_904370c093ceea4369659a3c810" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" ADD CONSTRAINT "FK_6520bbbcff8e5ce9db9abe8e2c6" FOREIGN KEY ("referralLinkId") REFERENCES "referral_link"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "addresses" ADD CONSTRAINT "FK_ae1b6a2290ac79ac41dff9aa574" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_9b27855a9c2ade186e5c55d1ec3" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_072d77ba258d8573c7d78fb3eee" FOREIGN KEY ("assignedOperatorId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "order" ADD CONSTRAINT "FK_08fcc4e8c5af1570909f08f5029" FOREIGN KEY ("deliveryAddressId") REFERENCES "addresses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "client" ADD CONSTRAINT "FK_ad3b4bf8dd18a1d467c5c0fc13a" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "system_users" ADD CONSTRAINT "FK_4bebfb43c67ff240e666ef977b1" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "slider_item" ADD CONSTRAINT "FK_57d074454c7118047ddd5775e4b" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "news_translation" ADD CONSTRAINT "FK_03a6155d79d5ea69f5114bf271a" FOREIGN KEY ("newsId") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory_properties_property" ADD CONSTRAINT "FK_06fb090af59d18c8c5cc5308e8d" FOREIGN KEY ("subcategoryId") REFERENCES "subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory_properties_property" ADD CONSTRAINT "FK_3a4c7675e9b9017456a6a615fe8" FOREIGN KEY ("propertyId") REFERENCES "property"("id") ON DELETE CASCADE ON UPDATE CASCADE`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subcategory_properties_property" DROP CONSTRAINT "FK_3a4c7675e9b9017456a6a615fe8"`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory_properties_property" DROP CONSTRAINT "FK_06fb090af59d18c8c5cc5308e8d"`
    )
    await queryRunner.query(
      `ALTER TABLE "news_translation" DROP CONSTRAINT "FK_03a6155d79d5ea69f5114bf271a"`
    )
    await queryRunner.query(
      `ALTER TABLE "slider_item" DROP CONSTRAINT "FK_57d074454c7118047ddd5775e4b"`
    )
    await queryRunner.query(
      `ALTER TABLE "system_users" DROP CONSTRAINT "FK_4bebfb43c67ff240e666ef977b1"`
    )
    await queryRunner.query(
      `ALTER TABLE "client" DROP CONSTRAINT "FK_ad3b4bf8dd18a1d467c5c0fc13a"`
    )
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_08fcc4e8c5af1570909f08f5029"`
    )
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_072d77ba258d8573c7d78fb3eee"`
    )
    await queryRunner.query(
      `ALTER TABLE "order" DROP CONSTRAINT "FK_9b27855a9c2ade186e5c55d1ec3"`
    )
    await queryRunner.query(
      `ALTER TABLE "addresses" DROP CONSTRAINT "FK_ae1b6a2290ac79ac41dff9aa574"`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" DROP CONSTRAINT "FK_6520bbbcff8e5ce9db9abe8e2c6"`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" DROP CONSTRAINT "FK_904370c093ceea4369659a3c810"`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item" DROP CONSTRAINT "FK_646bf9ece6f45dbe41c203e06e0"`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item_property" DROP CONSTRAINT "FK_307e9101a971fcac8fdbb3d68db"`
    )
    await queryRunner.query(
      `ALTER TABLE "order_item_property" DROP CONSTRAINT "FK_c4b5c49ca46f915827ac133fcb3"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart" DROP CONSTRAINT "FK_4355dbbef8931576d9e362d4ae1"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_6fddea56d2e542b72c932d394eb"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_75db0de134fe0f9fe9e4591b7bf"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item" DROP CONSTRAINT "FK_29e590514f9941296f3a2440d39"`
    )
    await queryRunner.query(
      `ALTER TABLE "referral_link" DROP CONSTRAINT "FK_3d4177f1052de66d9a0e6662914"`
    )
    await queryRunner.query(
      `ALTER TABLE "referral_link" DROP CONSTRAINT "FK_c37c5a9c003aff1c8255772fb04"`
    )
    await queryRunner.query(
      `ALTER TABLE "seller" DROP CONSTRAINT "FK_af49645e98a3d39bd4f3591b334"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item_property" DROP CONSTRAINT "FK_9172152ddc39f3c12e42b2a3abf"`
    )
    await queryRunner.query(
      `ALTER TABLE "cart_item_property" DROP CONSTRAINT "FK_c68a2e229d3cad28cff8292d651"`
    )
    await queryRunner.query(
      `ALTER TABLE "property_value" DROP CONSTRAINT "FK_f8cd076819a0662ceb2d313930a"`
    )
    await queryRunner.query(
      `ALTER TABLE "property_value_translation" DROP CONSTRAINT "FK_fbd660d0482fed1966b2716ffec"`
    )
    await queryRunner.query(
      `ALTER TABLE "property" DROP CONSTRAINT "FK_61d1e89f9c925575bec8cb5a1f1"`
    )
    await queryRunner.query(
      `ALTER TABLE "property_translation" DROP CONSTRAINT "FK_6dc0838054cb6cc2b4c4a11e7db"`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory" DROP CONSTRAINT "FK_3fc84b9483bdd736f728dbf95b2"`
    )
    await queryRunner.query(
      `ALTER TABLE "subcategory_translation" DROP CONSTRAINT "FK_5fc85eedf8e7037dca58cedd194"`
    )
    await queryRunner.query(
      `ALTER TABLE "products" DROP CONSTRAINT "FK_7527f75cb36bea4b7f2b86f7d1d"`
    )
    await queryRunner.query(
      `ALTER TABLE "products" DROP CONSTRAINT "FK_ff56834e735fa78a15d0cf21926"`
    )
    await queryRunner.query(
      `ALTER TABLE "product_translation" DROP CONSTRAINT "FK_77562fa6f960ba7268ff8e306f3"`
    )
    await queryRunner.query(
      `ALTER TABLE "product_image" DROP CONSTRAINT "FK_40ca0cd115ef1ff35351bed8da2"`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" DROP CONSTRAINT "FK_3bbcc2b7dc7522f18dc15280455"`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" DROP CONSTRAINT "FK_f2719d0128b133171957a4a2d5f"`
    )
    await queryRunner.query(
      `ALTER TABLE "product_property_value" DROP CONSTRAINT "FK_f280af5ac089e49b6b69437231c"`
    )
    await queryRunner.query(
      `ALTER TABLE "category_translation" DROP CONSTRAINT "FK_63e1ac2bf59c85a5d5a5322c637"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3a4c7675e9b9017456a6a615fe"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_06fb090af59d18c8c5cc5308e8"`
    )
    await queryRunner.query(`DROP TABLE "subcategory_properties_property"`)
    await queryRunner.query(`DROP TABLE "lang"`)
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5cebfe5911e6c83aaeeea8f54b"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7a6a11649889b1d6b6c0a75e5d"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_378f75b661b3564e1543256106"`
    )
    await queryRunner.query(`DROP TABLE "news"`)
    await queryRunner.query(`DROP TYPE "public"."news_status_enum"`)
    await queryRunner.query(`DROP TABLE "news_translation"`)
    await queryRunner.query(`DROP TABLE "slider_item"`)
    await queryRunner.query(`DROP TABLE "user"`)
    await queryRunner.query(`DROP TYPE "public"."user_status_enum"`)
    await queryRunner.query(`DROP TYPE "public"."user_role_enum"`)
    await queryRunner.query(`DROP TABLE "system_users"`)
    await queryRunner.query(`DROP TABLE "client"`)
    await queryRunner.query(`DROP TYPE "public"."client_gender_enum"`)
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7a9573d6a1fb982772a9123320"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4e9f8dd16ec084bca97b3262ed"`
    )
    await queryRunner.query(`DROP TABLE "order"`)
    await queryRunner.query(`DROP TYPE "public"."order_paymentmethod_enum"`)
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`)
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1d330f492f2c7cde2746739ae8"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ae1b6a2290ac79ac41dff9aa57"`
    )
    await queryRunner.query(`DROP TABLE "addresses"`)
    await queryRunner.query(`DROP TYPE "public"."addresses_type_enum"`)
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6520bbbcff8e5ce9db9abe8e2c"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_646bf9ece6f45dbe41c203e06e"`
    )
    await queryRunner.query(`DROP TABLE "order_item"`)
    await queryRunner.query(`DROP TABLE "order_item_property"`)
    await queryRunner.query(`DROP TABLE "cart"`)
    await queryRunner.query(`DROP TABLE "cart_item"`)
    await queryRunner.query(`DROP TABLE "referral_link"`)
    await queryRunner.query(`DROP TABLE "seller"`)
    await queryRunner.query(`DROP TABLE "cart_item_property"`)
    await queryRunner.query(`DROP TABLE "property_value"`)
    await queryRunner.query(`DROP TABLE "property_value_translation"`)
    await queryRunner.query(`DROP TABLE "property"`)
    await queryRunner.query(`DROP TYPE "public"."property_inputtype_enum"`)
    await queryRunner.query(`DROP TABLE "property_translation"`)
    await queryRunner.query(`DROP TABLE "subcategory"`)
    await queryRunner.query(`DROP TABLE "subcategory_translation"`)
    await queryRunner.query(`DROP TABLE "category"`)
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9e5b46d54cb77570fa51430ef6"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_54887cbf1d452f533082269f5f"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3bc954b9e8a3a02e45106cac22"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1846199852a695713b1f8f5e9a"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8f8c69d951dbae5c821835a03a"`
    )
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c44ac33a05b144dd0d9ddcf932"`
    )
    await queryRunner.query(`DROP TABLE "products"`)
    await queryRunner.query(`DROP TYPE "public"."products_status_enum"`)
    await queryRunner.query(`DROP TABLE "product_translation"`)
    await queryRunner.query(`DROP TABLE "product_image"`)
    await queryRunner.query(`DROP TABLE "product_property_value"`)
    await queryRunner.query(`DROP TABLE "category_translation"`)
  }
}
