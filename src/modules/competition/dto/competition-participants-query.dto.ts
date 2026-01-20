import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsInt, Min, Max } from "class-validator"
import { Type } from "class-transformer"
import { generateMessage } from "src/utils/message-generator"

export class CompetitionParticipantsQueryDto {
  @ApiProperty({
    example: 1,
    description: "Page number",
    required: false,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt(generateMessage("validation.integer"))
  @Min(1, generateMessage("validation.min"))
  page?: number = 1

  @ApiProperty({
    example: 10,
    description: "Items per page",
    required: false,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt(generateMessage("validation.integer"))
  @Min(1, generateMessage("validation.min"))
  @Max(100, generateMessage("validation.max"))
  limit?: number = 10
}
