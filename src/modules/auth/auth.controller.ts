// @modules/auth/auth.controller.ts

import {
  Body,
  Controller,
  Post,
  UseGuards,
  Get,
  HttpStatus,
} from "@nestjs/common"
import { AuthService } from "./auth.service"
import { RequestOtpDto } from "./dto/request-otp.dto"
import { VerifyOtpDto } from "./dto/verify-otp.dto"
import { RegisterDto } from "./dto/register.dto"
import { LoginDto } from "./dto/login.dto"
import { JwtRefreshGuard } from "./guards/jwt-auth.guard"
import { CurrentUser } from "./decorators/current-user.decorator"

import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from "@nestjs/swagger"
import { ApiResponseDto } from "src/common/dto/api-response.dto"
import { I18nLang } from "nestjs-i18n"
import { Lang } from "src/types/Lang"
import { LoginResponseDto, RegisterResponseDto } from "./dto/auth-response.dto"
import { UserResponseDto } from "@modules/user/dto/user-responce.dto"
// Removed legacy register-request flow
import { ResetPasswordDto } from "./dto/reset-password.dto"
import { TelegramUserDto } from "./dto/telegram-user.dto"
import { PerformanceMonitor } from "@common/decorators/performance-monitor.decorator"

@ApiTags("Authentication")
@Controller("auth")
// @UseInterceptors(TranslationInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("request-otp")
  @ApiOperation({
    summary: "OTP kod so'rash",
    description:
      "Telefon raqamiga SMS orqali 6 xonali kod yuborish (telefon tasdiqlash yoki parol tiklash uchun)",
  })
  @ApiBody({ type: RequestOtpDto })
  @ApiResponse({ status: HttpStatus.OK, description: "OTP code sent" })
  async requestOtp(@Body() dto: RequestOtpDto, @I18nLang() lang: Lang) {
    const result = await this.authService.requestOtp(dto, lang)
    return new ApiResponseDto(result, "otp_sent", lang)
  }

  @Post("verify-otp")
  @ApiOperation({
    summary: "OTP kodni tekshirish",
    description:
      "Yuborilgan 6 xonali kodni tekshirish (telefon tasdiqlash yoki parol tiklash uchun)",
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiResponse({ status: HttpStatus.OK, description: "OTP verified" })
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return await this.authService.verifyOtp(dto)
  }

  @Post("register")
  @ApiOperation({
    summary: "Ro'yxatdan o'tish",
    description:
      "Yangi foydalanuvchi yaratish. Faqat CLIENT yoki SELLER rollari ruxsat etiladi. Admin va Operator rollari maxsus tizim orqali yaratiladi.",
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: HttpStatus.CREATED, description: "Registered" })
  async register(@Body() dto: RegisterDto, @I18nLang() lang: Lang) {
    const result = await this.authService.register(dto)
    return new ApiResponseDto(result, "register_success", lang)
  }

  // legacy register-request endpoints removed per new spec

  @Post("login")
  @PerformanceMonitor("login")
  @ApiOperation({
    summary: "Tizimga kirish",
    description: "Telefon raqam va parol orqali tizimga kirish",
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Muvaffaqiyatli tizimga kirildi",
    type: LoginResponseDto,
  })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto)
  }

  @ApiBearerAuth("access-token")
  @Get("me")
  @UseGuards(JwtRefreshGuard)
  @ApiOperation({
    summary: "Joriy foydalanuvchi ma'lumotlari",
    description:
      "JWT token orqali joriy foydalanuvchi batafsil ma'lumotlarini olish",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      "Foydalanuvchi batafsil ma'lumotlari (seller lar uchun Facebook API key bilan)",
    type: UserResponseDto,
  })
  async getMe(@CurrentUser() user: { userId: string }) {
    return await this.authService.getMe(user.userId)
  }

  @Post("reset-password")
  @ApiOperation({
    summary: "Parolni tiklash",
    description: "OTP kod bilan parolni yangilash",
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Parol muvaffaqiyatli yangilandi",
  })
  async resetPassword(@Body() body: ResetPasswordDto) {
    return await this.authService.resetPasswordByOtpCode(
      body.phone,
      body.otpCode,
      body.newPassword
    )
  }

  @Post("phone-verify")
  @ApiOperation({ summary: "Verify OTP and login or register user" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        phone: { type: "string", example: "+998901234567" },
        otp: { type: "string", example: "123456" },
      },
      required: ["phone", "otp"],
    },
  })
  async phoneVerify(@Body() dto: { phone: string; otp: string }) {
    return this.authService.verifyOtpAndLoginOrRegister(dto.phone, dto.otp)
  }

  @Post("telegram")
  @ApiOperation({
    summary: "Telegram Login Widget auth (web)",
    description: "Verifies Telegram signature and logs in / creates user",
  })
  @ApiBody({ type: TelegramUserDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Authenticated",
    type: LoginResponseDto,
  })
  async telegramLogin(@Body() dto: TelegramUserDto) {
    return this.authService.loginWithTelegram(dto)
  }
}
