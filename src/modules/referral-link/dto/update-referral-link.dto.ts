import { PartialType } from "@nestjs/swagger"
import { CreateReferralLinkDto } from "./create-referral-link.dto"

export class UpdateReferralLinkDto extends PartialType(CreateReferralLinkDto) {}
