import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsDateString,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
  IsDate,
  MinDate,
} from "class-validator"
import { CreateCompetitionPrizeDto } from "./create-competition-prize.dto"
import { generateMessage } from "src/utils/message-generator"

export class CreateCompetitionDto {
  @ApiProperty({
    example: "2024-01-01T00:00:00Z",
    description: "Competition start date",
  })
  @IsDateString({}, generateMessage("validation.date"))
  startDate: string

  @ApiProperty({
    example: "2024-01-31T23:59:59Z",
    description: "Competition finish date",
  })
  @IsDateString({}, generateMessage("validation.date"))
  finishDate: string

  @ApiProperty({
    type: [CreateCompetitionPrizeDto],
    description: "Competition prizes",
    example: [
      { rank: "1", prize: "iPhone 15 Pro" },
      { rank: "2", prize: "Samsung Galaxy S24" },
      { rank: "3-5", prize: "AirPods Pro" },
    ],
  })
  @IsArray(generateMessage("validation.array"))
  @ArrayMinSize(1, generateMessage("validation.minArray"))
  @ArrayMaxSize(10, { message: "Maximum 10 prizes allowed" })
  @ValidateNested({ each: true })
  @Type(() => CreateCompetitionPrizeDto)
  prizes: CreateCompetitionPrizeDto[]
}
