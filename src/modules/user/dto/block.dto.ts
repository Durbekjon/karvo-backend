import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean } from "class-validator";

export class BlockDto {
  @ApiProperty({ description:"Block or unblock the user", example: true })
  @IsBoolean()
  isActive: boolean
}