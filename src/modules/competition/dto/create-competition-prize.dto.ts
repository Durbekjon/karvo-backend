import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNotEmpty, Length, Matches } from "class-validator"
import { generateMessage } from "src/utils/message-generator"

export class CreateCompetitionPrizeDto {
  @ApiProperty({
    example: "1",
    description: "Prize rank (e.g., '1', '2', '3-5')",
  })
  @IsString(generateMessage("validation.string"))
  @IsNotEmpty(generateMessage("validation.required"))
  @Length(1, 20, { message: "Rank must be between 1 and 20 characters" })
  @Matches(/^[0-9\-,\s]+$/, {
    message: "Rank can only contain numbers, hyphens, commas, and spaces",
  })
  rank: string

  @ApiProperty({
    example: "iPhone 15 Pro",
    description: "Prize description",
  })
  @IsString(generateMessage("validation.string"))
  @IsNotEmpty(generateMessage("validation.required"))
  @Length(1, 200, {
    message: "Prize description must be between 1 and 200 characters",
  })
  prize: string
}
