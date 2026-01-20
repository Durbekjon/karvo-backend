import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Column,
} from "typeorm"

import { ApiProperty } from "@nestjs/swagger"
import { Client } from "src/modules/client/entities/client.entity"
import { CartItem } from "@modules/cart-item/entities/cart-item.entity"
import { User } from "@modules/user/entities/user.entity"

@Entity()
export class Cart {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @OneToOne(() => Client, (client) => client.cart)
  @JoinColumn()
  client: Client

  @ApiProperty({
    type: () => [CartItem],
    description: "Savatcha elementlari",
  })
  @OneToMany(() => CartItem, (item) => item.cart, {
    cascade: true,
    eager: true,
  })
  items: CartItem[]

  @Column("decimal", { precision: 10, scale: 2, default: 0 })
  totalPrice: number

  @Column({ length: 50, nullable: true })
  promoCode?: string

  @Column("decimal", { precision: 10, scale: 2, default: 0 })
  discountAmount: number

  // Timestamps
  @ApiProperty({ description: "Yaratilgan vaqt" })
  @CreateDateColumn()
  createdAt: Date

  @ApiProperty({ description: "Yangilangan vaqt" })
  @UpdateDateColumn()
  updatedAt: Date

  // Virtual fields
  get isGuest(): boolean {
    return !this.client
  }

  get isAuth(): boolean {
    return !!this.client
  }

  get isEmpty(): boolean {
    return this.items.length === 0
  }

  get finalPrice(): number {
    return Math.max(0, this.totalPrice - this.discountAmount)
  }

  get hasPromoCode(): boolean {
    return !!this.promoCode
  }
}
