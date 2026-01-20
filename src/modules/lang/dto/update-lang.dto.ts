import { PartialType } from "@nestjs/swagger"
import { LangDto } from "./lang.dto"

export class UpdateLangDto extends PartialType(LangDto) {}
