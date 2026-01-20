import { IsOptional, IsString } from "class-validator"
import { ApiPropertyOptional } from "@nestjs/swagger"

export class LogActionDto {
  @ApiPropertyOptional({ description: "Uzbek action text", example: "Buyurtma holati yangilandi" })
  @IsOptional()
  @IsString()
  uz?: string

  @ApiPropertyOptional({ description: "Russian action text", example: "Статус заказа обновлён" })
  @IsOptional()
  @IsString()
  ru?: string

  @ApiPropertyOptional({ description: "English action text", example: "Order status updated" })
  @IsOptional()
  @IsString()
  en?: string
}


