import { ApiProperty } from "@nestjs/swagger"
import { IsEnum, IsOptional, IsString } from "class-validator"
import { LeadStatus } from "../entities/facebook-lead.entity"

export class UpdateLeadStatusDto {
  @ApiProperty({
    enum: LeadStatus,
    example: LeadStatus.CONTACTED,
    description: "New status for the lead",
  })
  @IsEnum(LeadStatus)
  status: LeadStatus

  @ApiProperty({
    example: "Called customer, interested in product",
    description: "Optional notes about the lead",
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string
}
