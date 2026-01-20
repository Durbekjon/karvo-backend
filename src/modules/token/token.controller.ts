import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from "@nestjs/common"
import { TokenService } from "./token.service"
import { CreateTokenDto } from "./dto/create-token.dto"
import { UpdateTokenDto } from "./dto/update-token.dto"
import { TokenResponseDto } from "./dto/token-response.dto"
import { CurrentTokenResponseDto } from "./dto/current-token-response.dto"

@Controller("token")
export class TokenController {
  constructor(private readonly tokenService: TokenService) {}

  @Get()
  async getCurrentToken(): Promise<CurrentTokenResponseDto> {
    return this.tokenService.getCurrentToken()
  }

  @Get("all")
  async getAllTokens(): Promise<TokenResponseDto[]> {
    return this.tokenService.getAllTokens()
  }

  @Get(":id")
  async getTokenById(@Param("id") id: string): Promise<TokenResponseDto> {
    return this.tokenService.getTokenById(id)
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createToken(
    @Body(ValidationPipe) createTokenDto: CreateTokenDto
  ): Promise<TokenResponseDto> {
    return this.tokenService.createToken(createTokenDto)
  }

  @Put(":id")
  async updateToken(
    @Param("id") id: string,
    @Body(ValidationPipe) updateTokenDto: UpdateTokenDto
  ): Promise<TokenResponseDto> {
    return this.tokenService.updateToken(id, updateTokenDto)
  }

  @Put(":id/activate")
  async activateToken(@Param("id") id: string): Promise<TokenResponseDto> {
    return this.tokenService.activateToken(id)
  }

  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async deleteToken(@Param("id") id: string): Promise<{ message: string }> {
    return this.tokenService.deleteToken(id)
  }
}
