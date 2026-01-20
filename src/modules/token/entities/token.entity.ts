import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm"

/**
 * Token Entity - Telegram Bot Token Management
 * Stores and manages Telegram bot tokens with single active token constraint
 */
@Entity()
export class Token {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column({ type: "text", unique: true })
  @Index()
  token: string

  @Column({ default: true })
  isActive: boolean

  @Column({ type: "text", nullable: true })
  description?: string

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
