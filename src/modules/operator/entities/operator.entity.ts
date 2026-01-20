// src/operator/entities/operator.entity.ts
import {
  Entity,
  OneToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  Column,
} from "typeorm"
import { User } from "@modules/user/entities/user.entity"

@Entity()
export class Operator {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column({ unique: true, type: "int", generated: "increment" })
  operatorNumber: number
  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  balance: number
  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  coin: number
  @OneToOne(() => User, (user) => user.operator, {
    cascade: ["insert"],
    eager: true,
    onDelete: "CASCADE",
  })
  @JoinColumn()
  user: User
}
