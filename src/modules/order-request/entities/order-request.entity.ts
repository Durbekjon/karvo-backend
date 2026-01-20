import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm"
import { Order } from "src/modules/order/entities/order.entity"
import { Seller } from "src/modules/seller/entities/seller.entity"

@Entity("order_request")
export class OrderRequest {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Index()
  @ManyToOne(() => Order, { onDelete: "CASCADE" })
  @JoinColumn()
  order: Order

  @Index()
  @ManyToOne(() => Seller, (seller) => seller.orderRequests, {
    onDelete: "CASCADE",
  })
  @JoinColumn()
  seller: Seller

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
