import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common"
import { TranslatableException } from "@/utils/exception"
import { LoggerService } from "@common/logger/logger.service"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { TelegramBotConnection } from "./entities/telegram-bot-connection.entity"
import { ConnectAccountDto } from "./dto/connect-account.dto"
import { UserService } from "@modules/user/user.service"
import { Role } from "src/types/Role"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"

@Injectable()
export class AccountLinkService {
  constructor(
    @InjectRepository(TelegramBotConnection)
    private readonly connectionRepo: Repository<TelegramBotConnection>,
    @InjectRepository(Seller)
    private readonly sellerRepo: Repository<Seller>,
    private readonly userService: UserService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly logger: LoggerService
  ) {}

  /**
   * Validates provided apiKey by looking up a SELLER user via existing services.
   * Upserts TelegramBotConnection by seller and telegramId.
   */
  async connect(dto: ConnectAccountDto) {
    const { apiKey, telegramId, botUsername, metadata } = dto

    if (!apiKey?.trim()) {
      throw new TranslatableException("errors.auth.api_key_required", null, 400)
    }
    if (!telegramId?.trim()) {
      throw new TranslatableException(
        "errors.auth.telegram_id_required",
        null,
        400
      )
    }

    // 1) Validate API key using existing user lookup (supports seller/client)
    const user = await this.userService.findByApiKey(apiKey.trim())
    if (!user) {
      throw new TranslatableException("errors.auth.invalid_api_key", null, 401)
    }
    if (user.role !== Role.SELLER || !user.seller) {
      // Note: requirement says: user must be seller
      throw new TranslatableException(
        "errors.insufficient_permissions",
        null,
        401
      )
    }

    // Confirm seller row and apiKey match seller
    const seller = await this.sellerRepo.findOne({
      where: { id: user.seller.id },
      select: ["id", "apiKey"],
    })
    if (!seller) {
      throw new TranslatableException("errors.seller.not_found", null, 404)
    }
    if (seller.apiKey !== apiKey.trim()) {
      // prevent using client apiKey
      throw new TranslatableException(
        "errors.auth.api_key_not_seller",
        null,
        401
      )
    }

    // 2) Upsert connection record by seller and telegramId
    let connection = await this.connectionRepo.findOne({
      where: { seller: { id: seller.id } },
      relations: ["seller"],
    })

    if (!connection) {
      this.logger.debug("Telegram connection not found; creating new", {
        sellerId: seller.id,
      })
      connection = this.connectionRepo.create({
        seller,
        telegramId: telegramId.trim(),
        botUsername: botUsername?.trim(),
        metadata: metadata ?? null,
        isActive: true,
        lastValidatedAt: new Date(),
      })
      await this.connectionRepo.save(connection)
      await this.userRepo.update(user.id, {
        telegramId: telegramId.trim(),
      })
      return {
        isNew: true,
        connectionId: connection.id,
        sellerId: seller.id,
        telegramId: connection.telegramId,
        botUsername: connection.botUsername,
        isActive: connection.isActive,
      }
    }

    // Update existing
    connection.botUsername = botUsername?.trim() || connection.botUsername
    connection.metadata = metadata ?? connection.metadata
    connection.isActive = true
    connection.lastValidatedAt = new Date()
    connection.telegramId = telegramId
    await this.connectionRepo.save(connection)
    return {
      isNew: false,
      connectionId: connection.id,
      sellerId: seller.id,
      telegramId: connection.telegramId,
      botUsername: connection.botUsername,
      isActive: connection.isActive,
    }
  }
}
