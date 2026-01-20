import { CartItemProperty } from "@modules/cart-item-property/entities/cart-item-property.entity"
import { Cart } from "@modules/cart/entities/cart.entity"
import { Product } from "@modules/product/entities/product.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
} from "typeorm"

@Entity()
export class CartItem {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: "CASCADE" })
  cart: Cart

  @ManyToOne(() => Product)
  product: Product

  @Column("int")
  quantity: number

  @Column("decimal", { precision: 10, scale: 2 })
  price: number

  @OneToMany(() => CartItemProperty, (p) => p.cartItem, { cascade: true })
  properties: CartItemProperty[]

  @ManyToOne(() => ReferralLink, { nullable: true, eager: true })
  referralLink?: ReferralLink

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  lastModified: Date

  @Column({ type: "boolean", default: false })
  deleted: boolean
}
