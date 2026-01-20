//@modules/user/entities/user.entity.ts
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from "typeorm"
import { Role } from "src/types/Role"
import { ApiProperty } from "@nestjs/swagger"
import { UserStatus } from "src/types/User"
import { Exclude } from "class-transformer"
import { Client } from "src/modules/client/entities/client.entity"

import { Seller } from "@modules/seller/entities/seller.entity"
import { Operator } from "src/modules/operator/entities/operator.entity"

@Entity()
export class User {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Foydalanuvchi unique ID'si",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: "+998901234567",
    description: "Telefon raqami (login uchun ishlatiladi)",
  })
  @Column({ unique: true, length: 20 })
  phone: string

  @ApiProperty({
    example: "Dilmurod Karimov",
    description: "Foydalanuvchi to'liq ismi",
  })
  @Column({ length: 100 })
  name: string

  @ApiProperty({
    enum: Role,
    example: Role.CLIENT,
    description: "Foydalanuvchi roli: CLIENT, SELLER, OPERATOR, ADMIN",
  })
  @Column({
    type: "enum",
    enum: Role,
    default: Role.CLIENT,
  })
  role: Role

  @ApiProperty({
    enum: UserStatus,
    example: UserStatus.AUTH,
    description: "Foydalanuvchi holati: GUEST yoki AUTH",
  })
  @Column({
    type: "enum",
    enum: UserStatus,
    default: UserStatus.GUEST,
  })
  status: UserStatus

  @ApiProperty({
    example: "1234567890",
    description: "Telegram ID (ixtiyoriy)",
    required: false,
  })
  @Column({ nullable: true, unique: true, length: 50 })
  telegramId?: string

  @ApiProperty({
    example: "$2b$10$...",
    description: "Hashlangan parol (ixtiyoriy)",
    required: false,
  })
  @Exclude()
  @Column({ nullable: true, length: 255 })
  password?: string

  @ApiProperty({
    example: true,
    description: "Foydalanuvchi faolmi",
    default: true,
  })
  @Column({ default: true })
  isActive: boolean

  @OneToOne(() => Client, (client) => client.user, { cascade: true })
  client?: Client

  @OneToOne(() => Seller, (seller) => seller.user, { cascade: true })
  seller?: Seller

  @OneToOne(() => Operator, (operator) => operator.user, { cascade: true })
  operator?: Operator

  @ApiProperty({ description: "Yaratilgan vaqt" })
  @CreateDateColumn()
  createdAt: Date

  @ApiProperty({ description: "Yangilangan vaqt" })
  @UpdateDateColumn()
  updatedAt: Date
}
