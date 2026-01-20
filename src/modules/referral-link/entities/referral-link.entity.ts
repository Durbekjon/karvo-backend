import { ApiProperty } from "@nestjs/swagger"
import { Product } from "src/modules/product/entities/product.entity"
import { Seller } from "@modules/seller/entities/seller.entity"

import { User } from "@modules/user/entities/user.entity"
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm"

@Entity()
export class ReferralLink {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Product, { onDelete: "CASCADE", eager: true })
  @JoinColumn()
  product: Product

  // 🔹 change from User to Seller
  @ManyToOne(() => Seller, (s) => s.referralLinks, {
    onDelete: "CASCADE",
    eager: true,
  })
  @JoinColumn()
  seller: Seller

  @Column({ type: "int", default: 0 })
  clickCount: number

  @Column({ type: "decimal", default: 0 })
  discountApplied: number

  @Column({ type: "decimal", default: 0 })
  earnedAmount: number

  @Column({ type: "decimal", default: 0 })
  paidAmount: number

  @Column({ nullable: true })
  title?: string

  @Column({ type: "varchar", length: 500, nullable: false })
  link: string

  @Column({ type: "varchar", length: 20, nullable: false, unique: true })
  code: string

  @CreateDateColumn()
  createdAt: Date

  @Column({ type: "boolean", default: false })
  isArchived: boolean
}
