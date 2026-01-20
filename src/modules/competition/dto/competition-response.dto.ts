import { ApiProperty } from "@nestjs/swagger"
import { Competition } from "../entities/competition.entity"
import { CompetitionPrize } from "../entities/competition-prize.entity"
import { CompetitionParticipant } from "../entities/competition-participant.entity"

export class CompetitionPrizeResponseDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  rank: string

  @ApiProperty()
  prize: string

  @ApiProperty()
  createdAt: Date
}

export class CompetitionParticipantResponseDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  points: number

  @ApiProperty()
  joinedAt: Date

  @ApiProperty()
  updatedAt: Date

  @ApiProperty()
  seller: {
    id: string
    user: {
      id: string
      name: string
      phone: string
    }
    storeName?: string
  }
}

export class CompetitionResponseDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  startDate: Date

  @ApiProperty()
  finishDate: Date

  @ApiProperty()
  isActive: boolean

  @ApiProperty()
  isFinished: boolean

  @ApiProperty()
  createdAt: Date

  @ApiProperty()
  updatedAt: Date

  @ApiProperty({ type: [CompetitionPrizeResponseDto] })
  prizes: CompetitionPrizeResponseDto[]

  @ApiProperty({ type: [CompetitionParticipantResponseDto] })
  participants: CompetitionParticipantResponseDto[]

  @ApiProperty({ description: "Competition progress percentage (0-100)" })
  progress: number
}
