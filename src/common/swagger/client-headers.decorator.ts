import { applyDecorators } from "@nestjs/common"
import { ApiHeader } from "@nestjs/swagger"

export const ClientHeaders = () =>
  applyDecorators(
    ApiHeader({
      name: "x-client-id",
      description: "Client UUID (anon foydalanuvchi uchun unique ID)",
      required: true,
      schema: {
        type: "string",
        format: "uuid",
        example: "11111111-1111-1111-1111-111111111111",
      },
    }),
    ApiHeader({
      name: "x-lang",
      description: "Til (ixtiyoriy)",
      required: false,
      schema: { type: "string", enum: ["uz", "ru", "en"], default: "uz" },
    })
  )
