import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { Seller } from "@modules/seller/entities/seller.entity"

export enum LeadStatus {
  NEW = "new",
  CONTACTED = "contacted",
  QUALIFIED = "qualified",
  CONVERTED = "converted",
  LOST = "lost",
}

@Entity()
export class FacebookLead {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column()
  facebookLeadId: string

  @Column()
  name: string

  @Column()
  phone: string

  @Column({ nullable: true })
  email?: string

  @Column({ type: "json", nullable: true })
  additionalData?: Record<string, any>

  @Column({
    type: "enum",
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus

  @ManyToOne(() => ReferralLink, { onDelete: "CASCADE" })
  @JoinColumn()
  referralLink: ReferralLink

  @ManyToOne(() => Seller, { onDelete: "CASCADE" })
  @JoinColumn()
  seller: Seller

  @Column({ nullable: true })
  notes?: string

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
