import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm"

import { User } from "@modules/user/entities/user.entity"

export enum LogSource {
  System = "system",
  User = "user",
}

export interface LogActionPayload {
  uz?: string
  ru?: string
  en?: string
}

@Entity({ name: "order_logs" })
@Index("IDX_ORDER_LOGS_ORDER_ID_CREATED_AT", ["orderId", "createdAt"])
export class LogEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column({ type: "varchar", length: 255 })
  orderId: string

  @Column({ type: "enum", enum: LogSource, default: LogSource.System })
  source: LogSource

  @Column({ type: "varchar", length: 120 })
  category: string

  @Column({ type: "jsonb", nullable: true })
  action: LogActionPayload | null

  @Column({ type: "text", nullable: true })
  message: string | null

  @Column({ type: "jsonb", nullable: true })
  diff: Record<string, any> | null

  @Column({ name: "by_user_id", type: "uuid", nullable: true })
  byUserId: string | null

  @ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "by_user_id" })
  byUser?: User | null

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date
}


