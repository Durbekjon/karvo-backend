import { ApiProperty } from "@nestjs/swagger"
import { IsUUID, IsOptional, IsString, MaxLength } from "class-validator"

export class SaveAddressDto {
  @ApiProperty({ example: "11111111-1111-1111-1111-111111111111" })
  // @IsUUID()
  @IsString()
  regionId: string
}
