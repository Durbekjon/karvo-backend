import { ApiProperty } from "@nestjs/swagger"
import {
  Column,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm"
import { Order } from "src/modules/order/entities/order.entity"
import { Product } from "src/modules/product/entities/product.entity"
import { OrderItemProperty } from "src/modules/order-item-property/entities/order-item-property.entity"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"

@Entity()
export class OrderItem {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Index()
  @ManyToOne(() => Order, (order) => order.items, { onDelete: "CASCADE" })
  order: Order

  @ManyToOne(() => Product)
  product: Product

  @Column("int")
  quantity: number

  @Column("decimal", { precision: 10, scale: 2 })
  price: number // unit price at purchase

  @Column("decimal", { precision: 10, scale: 2 })
  subtotal: number

  @ApiProperty({
    description: "Commission amount per unit at the time of purchase",
    example: 1500.5,
  })
  @Column("decimal", { precision: 15, scale: 2, default: 0 })
  commissionAmount: number

  @OneToMany(() => OrderItemProperty, (prop) => prop.orderItem, {
    cascade: true,
  })
  properties: OrderItemProperty[]

  @Index()
  @ManyToOne(() => ReferralLink, { nullable: true, eager: true })
  referralLink?: ReferralLink

  @ApiProperty({ required: false, nullable: true })
  @Column({ type: "text", nullable: true })
  promotion?: string
}
