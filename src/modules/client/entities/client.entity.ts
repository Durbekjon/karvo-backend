import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm"
import { User } from "@modules/user/entities/user.entity"
import { Cart } from "@modules/cart/entities/cart.entity"
import { Order } from "src/modules/order/entities/order.entity"
import { Address } from "@modules/address/entities/address.entity"

@Entity()
@Unique(["user"])
export class Client {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @OneToOne(() => User, {
    cascade: ["insert"],
    eager: true,
    onDelete: "CASCADE",
  })
  @JoinColumn()
  user: User

  @Column({ default: true })
  isActive: boolean

  @OneToMany(() => Order, (order) => order.client, { cascade: true })
  orders: Order[]

  @OneToMany(() => Address, (address) => address.client, { cascade: true })
  addresses: Address[]

  @OneToOne(() => Cart, (cart) => cart.client, { cascade: true, eager: true }) // 🔹 moved Cart here
  cart: Cart

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  get fullName(): string {
    return this.user?.name || ""
  }

  get phone(): string {
    return this.user?.phone || ""
  }

  get totalOrders(): number {
    return this.orders?.length || 0
  }

  get isVip(): boolean {
    return this.totalOrders >= 10 // 10+ buyurtma = VIP mijoz
  }
}
