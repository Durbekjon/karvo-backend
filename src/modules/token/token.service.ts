import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
  Inject,
  forwardRef,
} from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { ConfigService } from "@nestjs/config"
import { Token } from "./entities/token.entity"
import { CreateTokenDto } from "./dto/create-token.dto"
import { UpdateTokenDto } from "./dto/update-token.dto"
import { TokenResponseDto } from "./dto/token-response.dto"
import { CurrentTokenResponseDto } from "./dto/current-token-response.dto"
import { TokenGateway } from "./token.gateway"

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name)

  constructor(
    @InjectRepository(Token)
    private readonly tokenRepository: Repository<Token>,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => TokenGateway))
    private readonly tokenGateway: TokenGateway
  ) {}

  /**
   * Get current active token
   * Falls back to config service if no active token found
   */
  async getCurrentToken(): Promise<CurrentTokenResponseDto> {
    try {
      const activeToken = await this.tokenRepository.findOne({
        where: { isActive: true },
        order: { updatedAt: "DESC" },
      })

      if (activeToken) {
        return {
          token: activeToken.token,
          description: activeToken.description,
          tokenId: activeToken.id,
        }
      }

      // Fallback to config service
      const fallbackToken = this.configService.get<string>("TELEGRAM_BOT_TOKEN")
      if (fallbackToken) {
        this.logger.warn(
          "No active token found in database, using fallback from config"
        )
        return {
          token: fallbackToken,
          description: "Fallback token from config",
          tokenId: "fallback",
        }
      }

      throw new NotFoundException("No active token found")
    } catch (error) {
      this.logger.error("Error getting current token", error)
      throw error
    }
  }

  /**
   * Get all tokens
   */
  async getAllTokens(): Promise<TokenResponseDto[]> {
    try {
      const tokens = await this.tokenRepository.find({
        order: { createdAt: "DESC" },
      })
      return tokens
    } catch (error) {
      this.logger.error("Error getting all tokens", error)
      throw error
    }
  }

  /**
   * Get token by ID
   */
  async getTokenById(id: string): Promise<TokenResponseDto> {
    try {
      const token = await this.tokenRepository.findOne({ where: { id } })
      if (!token) {
        throw new NotFoundException(`Token with ID ${id} not found`)
      }
      return token
    } catch (error) {
      this.logger.error(`Error getting token by ID ${id}`, error)
      throw error
    }
  }

  /**
   * Create new token
   * Ensures only one active token exists at a time
   */
  async createToken(createTokenDto: CreateTokenDto): Promise<TokenResponseDto> {
    try {
      // Check if token already exists
      const existingToken = await this.tokenRepository.findOne({
        where: { token: createTokenDto.token },
      })

      if (existingToken) {
        throw new ConflictException("Token already exists")
      }

      // If setting as active, deactivate all other tokens
      if (createTokenDto.isActive !== false) {
        await this.deactivateAllTokens()
      }

      const token = this.tokenRepository.create({
        ...createTokenDto,
        isActive: createTokenDto.isActive !== false,
      })

      const savedToken = await this.tokenRepository.save(token)
      this.logger.log(`Created new token with ID: ${savedToken.id}`)

      // Emit WebSocket event
      this.tokenGateway.broadcastTokenCreated(savedToken)

      return savedToken
    } catch (error) {
      this.logger.error("Error creating token", error)
      throw error
    }
  }

  /**
   * Update existing token
   * Ensures only one active token exists at a time
   */
  async updateToken(
    id: string,
    updateTokenDto: UpdateTokenDto
  ): Promise<TokenResponseDto> {
    try {
      const token = await this.tokenRepository.findOne({ where: { id } })
      if (!token) {
        throw new NotFoundException(`Token with ID ${id} not found`)
      }

      // Check if new token value already exists (if token is being updated)
      if (updateTokenDto.token && updateTokenDto.token !== token.token) {
        const existingToken = await this.tokenRepository.findOne({
          where: { token: updateTokenDto.token },
        })

        if (existingToken) {
          throw new ConflictException("Token already exists")
        }
      }

      // If setting as active, deactivate all other tokens
      if (updateTokenDto.isActive === true) {
        await this.deactivateAllTokens()
      }

      // Update token
      Object.assign(token, updateTokenDto)
      const updatedToken = await this.tokenRepository.save(token)

      this.logger.log(`Updated token with ID: ${id}`)

      // Emit WebSocket event
      this.tokenGateway.broadcastTokenUpdated(updatedToken)

      return updatedToken
    } catch (error) {
      this.logger.error(`Error updating token ${id}`, error)
      throw error
    }
  }

  /**
   * Delete token
   */
  async deleteToken(id: string): Promise<{ message: string }> {
    try {
      const token = await this.tokenRepository.findOne({ where: { id } })
      if (!token) {
        throw new NotFoundException(`Token with ID ${id} not found`)
      }

      await this.tokenRepository.remove(token)
      this.logger.log(`Deleted token with ID: ${id}`)

      // Emit WebSocket event
      this.tokenGateway.broadcastTokenDeleted(id)

      return { message: "Token deleted successfully" }
    } catch (error) {
      this.logger.error(`Error deleting token ${id}`, error)
      throw error
    }
  }

  /**
   * Deactivate all tokens
   */
  private async deactivateAllTokens(): Promise<void> {
    try {
      await this.tokenRepository.update({ isActive: true }, { isActive: false })
      this.logger.log("Deactivated all existing tokens")
    } catch (error) {
      this.logger.error("Error deactivating tokens", error)
      throw error
    }
  }

  /**
   * Activate specific token (deactivates others)
   */
  async activateToken(id: string): Promise<TokenResponseDto> {
    try {
      const token = await this.tokenRepository.findOne({ where: { id } })
      if (!token) {
        throw new NotFoundException(`Token with ID ${id} not found`)
      }

      // Deactivate all tokens first
      await this.deactivateAllTokens()

      // Activate the specified token
      token.isActive = true
      const updatedToken = await this.tokenRepository.save(token)

      this.logger.log(`Activated token with ID: ${id}`)

      // Emit WebSocket event
      this.tokenGateway.broadcastTokenActivated(updatedToken)

      return updatedToken
    } catch (error) {
      this.logger.error(`Error activating token ${id}`, error)
      throw error
    }
  }
}
