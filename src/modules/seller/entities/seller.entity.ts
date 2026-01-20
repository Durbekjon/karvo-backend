import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { User } from "@modules/user/entities/user.entity"
import { OrderRequest } from "src/modules/order-request/entities/order-request.entity"
import { CompetitionParticipant } from "@modules/competition/entities/competition-participant.entity"
import {
  Entity,
  Unique,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm"
import { ProductSeller } from "@/modules/product/entities/product-seller.entity"

@Entity()
@Unique(["user"]) // one Seller per User
export class Seller {
  @PrimaryGeneratedColumn("uuid")
  id: string

  // 🔹 owns the User relation, cascade insert
  @OneToOne(() => User, {
    cascade: ["insert"],
    eager: true,
    onDelete: "CASCADE",
  })
  @JoinColumn()
  user: User

  // Seller-specific fields
  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  balance: number

  @Column({ nullable: true })
  storeName?: string

  @Column({ type: "int", default: 0 })
  totalSales: number

  @Column({ type: "int", default: 0 })
  coins: number

  @Column({ nullable: true, unique: true })
  apiKey?: string

  @Column({ nullable: true })
  facebookAdAccountId?: string

  @OneToMany(() => ReferralLink, (r) => r.seller)
  referralLinks: ReferralLink[]

  @OneToMany(() => OrderRequest, (orderRequest) => orderRequest.seller)
  orderRequests: OrderRequest[]

  @OneToMany(() => CompetitionParticipant, (participant) => participant.seller)
  competitionParticipants: CompetitionParticipant[]

  @OneToMany(() => ProductSeller, (ps) => ps.seller, { cascade: true })
  productSellers: ProductSeller[]

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
