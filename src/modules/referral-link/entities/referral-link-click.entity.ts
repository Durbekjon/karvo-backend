import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Column,
  Index,
  RelationId,
} from "typeorm"
import { ReferralLink } from "./referral-link.entity"

@Entity("referral_link_clicks")
@Index("IDX_REFERRAL_LINK_CLICKS_LINK_CREATED", ["referralLink", "clickedAt"])
@Index("IDX_REFERRAL_LINK_CLICKS_CREATED", ["clickedAt"])
export class ReferralLinkClick {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => ReferralLink, { onDelete: "CASCADE" })
  @JoinColumn({ name: "referral_link_id" })
  referralLink: ReferralLink

  @RelationId((click: ReferralLinkClick) => click.referralLink)
  referralLinkId: string

  @CreateDateColumn({ type: "timestamptz", name: "clicked_at" })
  clickedAt: Date

  @Column({ type: "varchar", length: 45, nullable: true })
  ipAddress?: string

  @Column({ type: "varchar", length: 500, nullable: true })
  userAgent?: string
}

