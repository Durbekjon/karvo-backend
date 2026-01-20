import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  JoinColumn,
} from "typeorm"
// import { ApiProperty } from "@nestjs/swagger"
import { Client } from "src/modules/client/entities/client.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { OrderStatus } from "src/types/order-status.enum"
import { User } from "@modules/user/entities/user.entity"
import { Address } from "@modules/address/entities/address.entity"

/**
 * Order Entity - Buyurtma ma'lumotlari
 * Operator'lar tomonidan boshqariladi
 */
@Entity()
export class Order {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column({ unique: true, type: "int", generated: "increment" })
  orderNumber: number

  @ManyToOne(() => Client, (client) => client.orders, {
    onDelete: "CASCADE",
    nullable: false,
  })
  @JoinColumn()
  client: Client

  @Index()
  @Column({
    type: "enum",
    enum: OrderStatus,
    default: OrderStatus.NEW,
  })
  status: OrderStatus

  @Column("decimal")
  totalPrice: number

  @Column("decimal", { precision: 10, scale: 2, default: 0 })
  deliveryPrice: number

  @Column("decimal", { precision: 10, scale: 2, default: 0 })
  discountAmount: number

  @Column({ type: "text", nullable: true })
  notes?: string

  @Column({ type: "text", nullable: true })
  comment?: string

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn()
  assignedOperator?: User

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn()
  assignedDeliveryMan?: User

  @ManyToOne(() => Address, { nullable: true })
  @JoinColumn()
  deliveryAddress?: Address

  @Column({ type: "timestamp", nullable: true })
  deliveryTime?: Date

  @Column({
    type: "enum",
    enum: ["cash", "card", "online"],
    default: "cash",
  })
  paymentMethod: "cash" | "card" | "online"

  @Column({ default: false })
  isPaid: boolean

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
    eager: true,
  })
  items: OrderItem[]

  // Timestamps
  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  // Virtual fields
  get finalPrice(): number {
    return this.totalPrice
  }

  get itemsCount(): number {
    return this.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
  }

  get isAssigned(): boolean {
    return !!this.assignedOperator
  }

  get canBeCancelled(): boolean {
    return [OrderStatus.NEW, OrderStatus.PENDING].includes(this.status)
  }

  get isCompleted(): boolean {
    return this.status === OrderStatus.DELIVERED
  }

  // Settlement flag to ensure coins/commissions are applied once
  @Column({ type: "boolean", default: false })
  settlementApplied: boolean

  // Return settlement flag to ensure return settlements are applied once
  @Column({ type: "boolean", default: false })
  returnSettlementApplied: boolean
}
