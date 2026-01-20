import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm"
import { ApiProperty } from "@nestjs/swagger"
import { Competition } from "./competition.entity"

@Entity("competition_prizes")
export class CompetitionPrize {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Prize unique ID",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: "1",
    description: "Prize rank (e.g., '1', '2', '3-5')",
  })
  @Column({ type: "varchar", length: 50 })
  rank: string

  @ApiProperty({
    example: "iPhone 15 Pro",
    description: "Prize description",
  })
  @Column({ type: "text" })
  prize: string

  @ApiProperty({
    type: Competition,
    description: "Associated competition",
  })
  @ManyToOne(() => Competition, (competition) => competition.prizes, {
    onDelete: "CASCADE",
  })
  @JoinColumn()
  competition: Competition

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Creation timestamp",
  })
  @CreateDateColumn()
  createdAt: Date
}
