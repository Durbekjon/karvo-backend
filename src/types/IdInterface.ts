import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty } from "class-validator"
import { generateMessage } from "src/utils/message-generator"

export class ObjectWithId {
  @ApiProperty({
    type: String,
    example: "452d2daa-d180-41e7-a273-9ee5ae89e014",
  })
  @IsNotEmpty(generateMessage("validation.required"))
  id: string
}
