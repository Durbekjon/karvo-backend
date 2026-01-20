import { ApiProperty } from "@nestjs/swagger"
import { IsUUID } from "class-validator"

export class ChooseAddressDto {
  @ApiProperty()
  @IsUUID()
  addressId: string
}
