import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreateAddressDto } from "./create-address.dto"
import { SaveAddressDto } from "./save-address.dto"
import { IsBoolean, IsOptional } from "class-validator"

export class UpdateAddressDto extends PartialType(SaveAddressDto) {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isActive: boolean
}
