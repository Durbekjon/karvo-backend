import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"

export enum TransactionCategory {
  INCOME = "kirim",
  OUTCOME = "chiqim",
}

@Entity("transactions")
export class Transaction {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Seller, { nullable: false, onDelete: "CASCADE" })
  seller: Seller

  @Column({ type: "bigint" })
  amount: number

  @Column({ type: "enum", enum: TransactionCategory })
  @Index()
  category: TransactionCategory

  @CreateDateColumn()
  createdAt: Date
}
