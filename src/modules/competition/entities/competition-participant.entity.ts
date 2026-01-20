import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm"
import { ApiProperty } from "@nestjs/swagger"
import { Competition } from "./competition.entity"
import { Seller } from "@modules/seller/entities/seller.entity"

@Entity("competition_participants")
export class CompetitionParticipant {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Participant unique ID",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: 15,
    description: "Participant points",
  })
  @Index("IDX_PARTICIPANT_POINTS")
  @Column({ type: "int", default: 0 })
  points: number

  @ApiProperty({
    type: Competition,
    description: "Associated competition",
  })
  @ManyToOne(() => Competition, (competition) => competition.participants, {
    onDelete: "CASCADE",
  })
  @JoinColumn()
  competition: Competition

  @ApiProperty({
    type: Seller,
    description: "Participant seller",
  })
  @ManyToOne(() => Seller, (seller) => seller.competitionParticipants, {
    onDelete: "CASCADE",
  })
  @JoinColumn()
  seller: Seller

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Join timestamp",
  })
  @CreateDateColumn()
  joinedAt: Date

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Last update timestamp",
  })
  @UpdateDateColumn()
  updatedAt: Date
}
