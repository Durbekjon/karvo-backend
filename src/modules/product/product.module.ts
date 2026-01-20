import { Module } from "@nestjs/common"
import { ProductService } from "./product.service"
import { ProductController } from "./product.controller"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Product } from "./entities/product.entity"
import { ProductImage } from "src/modules/product-image/entities/product-image.entity"
import { ProductPropertyValue } from "src/modules/product-property-value/entities/product-property-value.entity"
import { ProductTranslation } from "src/modules/product-translation/entities/product-translation.entity"
import { Subcategory } from "src/modules/subcategory/entities/subcategory.entity"
import { Property } from "src/modules/property/entities/property.entity"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { SubcategoryModule } from "src/modules/subcategory/subcategory.module"
import { ImageUploadModule } from "src/modules/image-upload/image-upload.module"
import { ImageUploadService } from "src/modules/image-upload/image-upload.service"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "src/modules/referral-link/entities/referral-link-click.entity"
import { CommonModule } from "../../common/common.module"
import { User } from "../user/entities/user.entity"
import { Seller } from "../seller/entities/seller.entity"
import { ProductSeller } from "./entities/product-seller.entity"

@Module({
  controllers: [ProductController],
  providers: [ProductService, ImageUploadService],
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductImage,
      ProductPropertyValue,
      ProductTranslation,
      Subcategory,
      Property,
      PropertyValue,
      OrderItem,
      ReferralLink,
      ReferralLinkClick,
      User,
      Seller,
      ProductSeller,
    ]),
    SubcategoryModule,
    ImageUploadModule,
    CommonModule,
  ],
  exports: [ProductService],
})
export class ProductModule {}
