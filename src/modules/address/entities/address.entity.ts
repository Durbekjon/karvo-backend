import { Client } from "src/modules/client/entities/client.entity"
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm"
import { ApiProperty } from "@nestjs/swagger"

/**
 * Address Entity - Manzil ma'lumotlari
 * Mijozlar uchun yetkazib berish manzillari
 */
@Entity("addresses")
export class Address {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Manzil unique ID'si",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Mijoz ID'si",
  })
  @Index()
  @ManyToOne(() => Client, (client) => client.addresses, {
    onDelete: "CASCADE",
  })
  client: Client

  @ApiProperty({
    example: "Toshkent",
    description: "Shahar nomi",
  })
  @Column({ type: "varchar", length: 128 })
  city: string

  @Column({ type: "varchar", length: 128, nullable: true })
  regionId?: string | null

  @Column({ type: "varchar", length: 128, nullable: true })
  district?: string | null

  @Column({ type: "varchar", length: 128, nullable: true })
  districtId?: string | null

  @ApiProperty({
    example: "+998901234567",
    description: "Qo'shimcha telefon raqami",
    required: false,
  })
  @Column({ type: "varchar", length: 20, nullable: true })
  phone?: string

  @ApiProperty({
    example: "Dilmurod Karimov",
    description: "Qabul qiluvchi ismi",
    required: false,
  })
  @Column({ type: "varchar", length: 100, nullable: true })
  recipientName?: string

  @ApiProperty({
    example: "Ofis, 2-qavat",
    description: "Qo'shimcha ma'lumot",
    required: false,
  })
  @Column({ type: "text", nullable: true })
  notes?: string

  @ApiProperty({
    example: true,
    description: "Asosiy manzilmi",
    default: false,
  })
  @Column({ type: "boolean", default: false })
  @Index()
  isPrimary: boolean

  @ApiProperty({
    example: true,
    description: "Manzil faolmi",
    default: true,
  })
  @Column({ type: "boolean", default: true })
  isActive: boolean

  // Timestamps
  @ApiProperty({ description: "Yaratilgan vaqt" })
  @CreateDateColumn()
  createdAt: Date

  @ApiProperty({ description: "Yangilangan vaqt" })
  @UpdateDateColumn()
  updatedAt: Date

  // Virtual fields
  get fullAddress(): string {
    const parts = [this.city].filter(Boolean)
    return parts.join(", ")
  }

  get displayName(): string {
    return this.recipientName || this.client?.fullName || "Noma'lum"
  }

  get contactPhone(): string {
    return this.phone || this.client?.phone || ""
  }
}
