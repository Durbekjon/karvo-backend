import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from "typeorm"
import { ApiProperty } from "@nestjs/swagger"
import { CompetitionPrize } from "./competition-prize.entity"
import { CompetitionParticipant } from "./competition-participant.entity"

@Entity("competitions")
export class Competition {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Competition unique ID",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Competition start date",
  })
  @Index("IDX_COMPETITION_START_DATE")
  @Column({ type: "timestamp" })
  startDate: Date

  @ApiProperty({
    example: "2024-01-31T23:59:59Z",
    description: "Competition finish date",
  })
  @Index("IDX_COMPETITION_FINISH_DATE")
  @Column({ type: "timestamp" })
  finishDate: Date

  @ApiProperty({
    example: true,
    description: "Whether the competition is currently active",
  })
  @Index("IDX_COMPETITION_ACTIVE")
  @Column({ type: "boolean", default: false })
  isActive: boolean

  @ApiProperty({
    example: false,
    description: "Whether the competition has finished",
  })
  @Index("IDX_COMPETITION_FINISHED")
  @Column({ type: "boolean", default: false })
  isFinished: boolean

  @ApiProperty({
    type: [CompetitionPrize],
    description: "Competition prizes",
  })
  @OneToMany(() => CompetitionPrize, (prize) => prize.competition)
  prizes: CompetitionPrize[]

  @ApiProperty({
    type: [CompetitionParticipant],
    description: "Competition participants",
  })
  @OneToMany(
    () => CompetitionParticipant,
    (participant) => participant.competition
  )
  participants: CompetitionParticipant[]

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Creation timestamp",
  })
  @CreateDateColumn()
  createdAt: Date

  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Last update timestamp",
  })
  @UpdateDateColumn()
  updatedAt: Date
}
