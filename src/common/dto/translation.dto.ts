import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsArray, ArrayMinSize, ValidateNested } from "class-validator"
import { generateMessage } from "src/utils/message-generator"
import { NoDuplicateLangs } from "src/validators/NoDuplicateLangs"
import { RequireThreeLangs } from "src/validators/RequireThreeLangs"

export function TranslationDtoFactory<T>(ItemClass: new () => T) {
  class TranslationDTO {
    @ApiProperty({
      type: () => [ItemClass],
      description: "3 tilda tarjimalar (uz, ru, en)",
    })
    @IsArray(generateMessage("validation.isArray"))
    @ArrayMinSize(3, generateMessage("validation.translation-size"))
    @ValidateNested({ each: true })
    @NoDuplicateLangs(generateMessage("validation.uniquesLang"))
    @RequireThreeLangs(generateMessage("validation.requireThreeLangs"))
    @Type(() => ItemClass)
    translations: T[]
  }
  return TranslationDTO
}
