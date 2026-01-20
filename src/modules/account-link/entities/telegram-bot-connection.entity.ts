import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"

@Entity()
@Index(["seller", "telegramId"], { unique: true })
export class TelegramBotConnection {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Seller, { eager: true, onDelete: "CASCADE" })
  @JoinColumn()
  seller: Seller

  @Column({ type: "varchar", length: 50 })
  telegramId: string

  @Column({ type: "varchar", length: 64, nullable: true })
  botUsername?: string | null

  @Column({ type: "jsonb", nullable: true })
  metadata?: any | null

  @Column({ type: "boolean", default: true })
  isActive: boolean

  @Column({ type: "timestamptz", nullable: true })
  lastValidatedAt?: Date | null

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
