import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Cart } from "./entities/cart.entity"
import { CartItem } from "../cart-item/entities/cart-item.entity"
import { CartItemProperty } from "../cart-item-property/entities/cart-item-property.entity"
import { Product } from "@modules/product/entities/product.entity"
// import { ProductPropertyValue } from "../product-property-value/entities/product-property-value.entity"
// import { PropertyValue } from "../property-value/entities/property-value.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
// import { Address } from "../address/entities/address.entity"
import { CartService } from "./cart.service"
import { CartController } from "./cart.controller"
import { UserModule } from "@modules/user/user.module"

import { Client } from "src/modules/client/entities/client.entity"

@Module({
  controllers: [CartController],
  providers: [CartService],
  imports: [
    UserModule,
    TypeOrmModule.forFeature([
      Cart,
      CartItem,
      Product,
      ReferralLink,
      CartItemProperty,
      Client,
    ]),
  ],
})
export class CartModule {}
