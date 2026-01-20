import { CreateDateColumn, UpdateDateColumn, Entity, PrimaryColumn, Column } from "typeorm"

@Entity()
export class Settings {
  // Enforce singleton by using fixed primary key value 1
  @PrimaryColumn({ type: "int" })
  id: number

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  operatorFee: number

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  deliveryPrice: number

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}


