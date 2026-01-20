import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"

export enum WithdrawStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  REJECTED = "rejected",
}

@Entity("withdraw_requests")
export class WithdrawRequest {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Seller, { nullable: false, onDelete: "CASCADE" })
  seller: Seller

  @Column({ type: "varchar", length: 16 })
  @Index()
  cardNumber: string

  @Column({ type: "bigint" })
  amount: number

  @Column({
    type: "enum",
    enum: WithdrawStatus,
    default: WithdrawStatus.PENDING,
  })
  @Index()
  status: WithdrawStatus

  @CreateDateColumn()
  createdAt: Date
}
