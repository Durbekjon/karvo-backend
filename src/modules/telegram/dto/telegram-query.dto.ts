import { IsString, IsNotEmpty, IsOptional, IsIn } from "class-validator"
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Transform } from "class-transformer"
import { Logger } from "@nestjs/common"

const logger = new Logger("StatisticsQueryDto")

export class TelegramQueryDto {
  @ApiProperty({
    description: "Telegram ID for seller authentication",
    example: "123456789",
  })
  @Transform(({ value }) => {
    logger.debug(`[telegramId Transform] Input value: ${JSON.stringify(value)}, type: ${typeof value}`)
    if (value === null || value === undefined) {
      logger.debug(`[telegramId Transform] Returning null/undefined`)
      return value
    }
    // Handle both string and number inputs from query parameters
    const stringValue = String(value).trim()
    logger.debug(`[telegramId Transform] Transformed to: ${stringValue}`)
    return stringValue
  })
  @IsString()
  @IsNotEmpty({ message: "Telegram ID is required" })
  telegramId: string
}

export class StatisticsQueryDto extends TelegramQueryDto {
  @ApiPropertyOptional({
    description: "Statistics period",
    enum: ["daily", "yesterday", "weekly", "monthly"],
    default: "daily",
  })
  @Transform(({ value }) => {
    logger.debug(`[period Transform] Input value: ${JSON.stringify(value)}, type: ${typeof value}`)
    if (value === null || value === undefined || value === "") {
      logger.debug(`[period Transform] Returning default: daily`)
      return "daily"
    }
    const period = String(value).toLowerCase().trim()
    logger.debug(`[period Transform] Transformed to: ${period}, length: ${period.length}, charCodes: ${Array.from(period).map(c => c.charCodeAt(0)).join(',')}`)
    logger.debug(`[period Transform] Is in allowed list? ${["daily", "yesterday", "weekly", "monthly"].includes(period)}`)
    return period
  })
  @IsOptional()
  @IsString()
  @IsIn(["daily", "yesterday", "weekly", "monthly"], {
    message: "Period must be one of: daily, yesterday, weekly, monthly",
  })
  period?: string = "daily"
}
