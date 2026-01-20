import {
  Controller,
  Get,
  Query,
  UsePipes,
  ValidationPipe,
  Logger,
  Req,
  ArgumentMetadata,
} from "@nestjs/common"
import { TranslatableException } from "@/utils/exception"
import { TelegramService } from "./telegram.service"
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger"
import { TelegramQueryDto, StatisticsQueryDto } from "./dto/telegram-query.dto"
import { BalanceResponseDto } from "./dto/balance-response.dto"
import { PaymentHistoryResponseDto } from "./dto/payment-history.dto"
import { StatisticsResponseDto } from "./dto/statistics-response.dto"
import { EnhancedStatisticsResponseDto } from "./dto/enhanced-statistics-response.dto"

class LoggingValidationPipe extends ValidationPipe {
  private readonly logger = new Logger("ValidationPipe")

  async transform(value: any, metadata: ArgumentMetadata) {
    this.logger.debug(
      `[ValidationPipe] Transforming ${metadata.type} ${metadata.data || "root"}: ${JSON.stringify(value)}`
    )

    try {
      const result = await super.transform(value, metadata)
      this.logger.debug(
        `[ValidationPipe] Transformation successful: ${JSON.stringify(result)}`
      )
      return result
    } catch (error) {
      this.logger.error(
        `[ValidationPipe] Validation failed for ${metadata.type} ${metadata.data || "root"}`,
        {
          value: JSON.stringify(value),
          valueType: typeof value,
          metadata: JSON.stringify(metadata),
          error: error.message,
          errorResponse: error.getResponse ? error.getResponse() : error,
          stack: error.stack,
        }
      )
      throw error
    }
  }
}

@ApiTags("Telegram Bot APIs")
@Controller("telegram")
@UsePipes(
  new LoggingValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: false,
  })
)
export class TelegramController {
  private readonly logger = new Logger(TelegramController.name)

  constructor(private readonly telegramService: TelegramService) {}

  @Get("balance/by-telegram")
  @ApiOperation({ summary: "Get seller balance by Telegram ID" })
  @ApiResponse({
    status: 200,
    description: "Returns seller balance",
    type: BalanceResponseDto,
  })
  @ApiResponse({ status: 404, description: "Seller not found" })
  @ApiResponse({ status: 400, description: "Invalid telegram ID" })
  async getBalanceByTelegram(
    @Query() query: TelegramQueryDto
  ): Promise<BalanceResponseDto> {
    try {
      return await this.telegramService.getBalanceByTelegram(query.telegramId)
    } catch (error) {
      if (error.message === "Seller not found") {
        throw new TranslatableException("errors.seller.not_found", null, 404)
      }
      throw new TranslatableException("errors.validation_failed", null, 400)
    }
  }

  @Get("payments/by-telegram")
  @ApiOperation({ summary: "Get seller payment history by Telegram ID" })
  @ApiResponse({
    status: 200,
    description: "Returns seller payment history",
    type: PaymentHistoryResponseDto,
  })
  @ApiResponse({ status: 404, description: "Seller not found" })
  @ApiResponse({ status: 400, description: "Invalid telegram ID" })
  async getPaymentsByTelegram(
    @Query() query: TelegramQueryDto
  ): Promise<PaymentHistoryResponseDto> {
    try {
      return await this.telegramService.getPaymentsByTelegram(query.telegramId)
    } catch (error) {
      if (error.message === "Seller not found") {
        throw new TranslatableException("errors.seller.not_found", null, 404)
      }
      throw new TranslatableException("errors.validation_failed", null, 400)
    }
  }

  @Get("statistics/by-telegram")
  @ApiOperation({ summary: "Get seller statistics by Telegram ID" })
  @ApiResponse({
    status: 200,
    description: "Returns seller statistics",
    type: StatisticsResponseDto,
  })
  @ApiResponse({ status: 404, description: "Seller not found" })
  @ApiResponse({ status: 400, description: "Invalid telegram ID or period" })
  async getStatisticsByTelegram(
    @Query() query: StatisticsQueryDto,
    @Req() req: any
  ): Promise<EnhancedStatisticsResponseDto> {
    this.logger.debug(
      `[getStatisticsByTelegram] Raw query params: ${JSON.stringify(req.query)}`
    )
    this.logger.debug(
      `[getStatisticsByTelegram] Transformed query: telegramId=${query.telegramId}, period=${query.period}, periodType=${typeof query.period}`
    )
    this.logger.debug(
      `[getStatisticsByTelegram] Period value details: ${JSON.stringify({
        value: query.period,
        type: typeof query.period,
        length: query.period?.length,
        charCodes: query.period
          ? Array.from(query.period)
              .map((c) => c.charCodeAt(0))
              .join(",")
          : "null",
        isInAllowed: query.period
          ? ["daily", "yesterday", "weekly", "monthly"].includes(query.period)
          : false,
      })}`
    )

    try {
      return await this.telegramService.getEnhancedStatisticsByTelegram(
        query.telegramId,
        query.period
      )
    } catch (error) {
      this.logger.error(
        `[getStatisticsByTelegram] Error: ${error.message}`,
        error.stack
      )
      if (error.message === "Seller not found") {
        throw new TranslatableException("errors.seller.not_found", null, 404)
      }
      throw new TranslatableException("errors.validation_failed", null, 400)
    }
  }

  @Get("enhanced-statistics/by-telegram")
  @ApiOperation({ summary: "Get enhanced seller statistics by Telegram ID" })
  @ApiResponse({
    status: 200,
    description:
      "Returns enhanced seller statistics with visits, order counts by status, and total amount",
    type: EnhancedStatisticsResponseDto,
  })
  @ApiResponse({ status: 404, description: "Seller not found" })
  @ApiResponse({ status: 400, description: "Invalid telegram ID or period" })
  @ApiResponse({ status: 401, description: "Seller not authorized" })
  async getEnhancedStatisticsByTelegram(
    @Query() query: StatisticsQueryDto
  ): Promise<EnhancedStatisticsResponseDto> {
    try {
      return await this.telegramService.getEnhancedStatisticsByTelegram(
        query.telegramId,
        query.period
      )
    } catch (error) {
      if (error.message === "Seller not found") {
        throw new TranslatableException("errors.seller.not_found", null, 404)
      }
      if (error.message === "Seller not authorized") {
        throw new TranslatableException(
          "errors.seller.not_authorized",
          null,
          401
        )
      }
      throw new TranslatableException("errors.validation_failed", null, 400)
    }
  }
}
