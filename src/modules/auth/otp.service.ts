//@modules/auth/otp.service.ts
import { Injectable, Logger, BadRequestException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { Lang } from "src/types/Lang"

interface OtpData {
  code: string
  expiresAt: Date
  attempts: number
}

interface EskizTokenData {
  token: string
  expiresAt: Date
}

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name)
  private otpStore = new Map<string, OtpData>()
  private eskizTokenStore: EskizTokenData | null = null
  private readonly MAX_ATTEMPTS = 3
  private readonly OTP_EXPIRY_MINUTES = 5

  constructor(private configService: ConfigService) {}


  generateOtpCodePublic(): string {
    return this.generateOtpCode()
  }
  /**
   * Get SMS message by language
   */
  private getSmsMessage(code: string, lang?: Lang): string {
    // if (lang === Lang.ru) {
    //   return `${code} ваш код. Никому не скажите! Karvo - покупки на https://karvo.uz`
    // } else if (lang === Lang.en) {
    //   return `${code} - your code. Do not share this code with anyone! Karvo - smart shopping: https://karvo.uz`
    // } else {
      return `Karvo platformasidan tasdiqlash kodi: ${code}`
    // }
  }

  /**
   * Clean phone number - remove spaces and normalize
   */
  private cleanPhoneNumber(phone: string): string {
    return phone.replace(/\s+/g, "").trim()
  }

  /**
   * Generate 6 digit OTP code
   */
  private generateOtpCode(): string {
    const min = 100000 // 6 digits minimum
    const max = 999999 // 6 digits maximum
    return Math.floor(Math.random() * (max - min + 1) + min).toString()
  }

  /**
   * Get Eskiz API token
   */
  private async getEskizToken(): Promise<string | null> {
    // Check if we have a valid token
    if (this.eskizTokenStore && new Date() < this.eskizTokenStore.expiresAt) {
      return this.eskizTokenStore.token
    }

    const email =
      this.configService.get<string>("ESKIZ_EMAIL") ||
      "ashahriyor1202@gmail.com"
    const password =
      this.configService.get<string>("ESKIZ_PASSWORD") ||
      "BVCo3nfBgaQY7rn9FijO4Tf5lsplzICzTHLjxhhJ"

    if (!email || !password) {
      this.logger.warn("Eskiz credentials not configured")
      return null
    }

    try {
      const formData = new FormData()
      formData.append("email", email || "ashahriyor1202@gmail.com")
      formData.append(
        "password",
        password || "BVCo3nfBgaQY7rn9FijO4Tf5lsplzICzTHLjxhhJ"
      )

      const response = await fetch("https://notify.eskiz.uz/api/auth/login", {
        method: "POST",
        body: formData,
      })
      if (response.ok) {
        const data = await response.json()
        if (data.data?.token) {
          // Store token with 1 hour expiry (conservative)
          this.eskizTokenStore = {
            token: data.data.token,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
          }
          this.logger.log("Eskiz token obtained successfully")
          return data.data.token
        }
      }

      const errorText = await response.text()
      this.logger.error(`Failed to get Eskiz token: ${errorText}`)
      return null
    } catch (error) {
      this.logger.error(`Error getting Eskiz token: ${error.message}`)
      return null
    }
  }

  /**
   * Send SMS via Eskiz API
   */
  private async sendSmsEskiz(
    phone: string,
    code: string,
    lang: Lang = Lang.uz
  ): Promise<boolean> {
    const token = await this.getEskizToken()
    if (!token) return false

    try {
      const message = this.getSmsMessage(code, lang)
      const formData = new FormData()
      formData.append("mobile_phone", phone)
      formData.append("message", message)
      formData.append("from", "Karvo")
      formData.append("callback_url", "")

      const response = await fetch(
        "https://notify.eskiz.uz/api/message/sms/send",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      )
      if (response.ok) {
        this.logger.log(`Eskiz SMS sent successfully to ${phone}`)
        return true
      } else {
        const errorText = await response.text()
        this.logger.error(`Failed to send Eskiz SMS: ${errorText}`)
        return false
      }
    } catch (error) {
      this.logger.error(`Error sending Eskiz SMS: ${error.message}`)
      return false
    }
  }

  /**
   * Send SMS via Eskiz provider
   */
  private async sendSms(
    phone: string,
    code: string,
    lang?: Lang
  ): Promise<boolean> {
    // ALWAYS log the OTP code and phone number (dev and prod)
    this.logger.log(`📱 OTP CODE: ${code} | PHONE: ${phone}`)
    this.logger.log(`📱 SMS Message: ${this.getSmsMessage(code, lang)}`)

    // Check if Eskiz is configured
    const hasEskiz = !!this.configService.get<string>("ESKIZ_EMAIL")

    if (!hasEskiz) {
      this.logger.log(
        `⚠️ Eskiz not configured - OTP code for ${phone}: ${code}`
      )
      return true
    }

    // Send via Eskiz only
    const success = await this.sendSmsEskiz(phone, code, lang)

    if (success) {
      this.logger.log(
        `✅ SMS sent successfully to ${phone} via Eskiz - CODE: ${code}`
      )
    } else {
      this.logger.error(
        `❌ Failed to send SMS via Eskiz to ${phone} - CODE: ${code}`
      )
      // For development, still return true so OTP works
      const isDevelopment =
        this.configService.get<string>("NODE_ENV") === "development"
      if (isDevelopment) {
        this.logger.warn(
          `⚠️ Development mode: OTP will work despite SMS failure - CODE: ${code}`
        )
        return true
      }
    }

    return success
  }

  /**
   * Request OTP for phone number
   */
  async requestOtp(
    phone: string,
    lang?: Lang,
    codeParam?: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanPhone = this.cleanPhoneNumber(phone)

    // Clean up expired OTPs
    this.cleanupExpiredOtps()

    // Generate new OTP
    const code = codeParam || this.generateOtpCode()
    // const code = "000000"
    const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000)

    // ALWAYS log OTP generation (dev and prod)
    this.logger.log(`🔢 GENERATED OTP: ${code} for PHONE: ${cleanPhone}`)

    // Store OTP
    this.otpStore.set(cleanPhone, {
      code,
      expiresAt,
      attempts: 0,
    })
    // Send SMS
    const smsSent = await this.sendSms(cleanPhone, code, lang)

    if (smsSent) {
      return {
        success: true,
        message: "Tasdiqlash kodi yuborildi",
      }
    } else {
      this.otpStore.delete(cleanPhone)
      throw new BadRequestException("SMS yuborishda xatolik yuz berdi")
    }
  }

  /**
   * Verify OTP code
   */
  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const cleanPhone = this.cleanPhoneNumber(phone)

    // ALWAYS log verification attempt (dev and prod)
    this.logger.log(`🔍 VERIFY OTP: ${code} for PHONE: ${cleanPhone}`)
    console.log(`🔍 VERIFY OTP: ${code} for PHONE: ${cleanPhone}`)

    // Clean up expired OTPs
    this.cleanupExpiredOtps()

    const otpData = this.otpStore.get(cleanPhone)

    if (!otpData) {
      this.logger.warn(`OTP not found for phone: ${cleanPhone}`)
      return false
    }

    // Check if expired
    if (new Date() > otpData.expiresAt) {
      this.otpStore.delete(cleanPhone)
      this.logger.warn(`OTP expired for phone: ${cleanPhone}`)
      return false
    }

    // Check attempts
    if (otpData.attempts >= this.MAX_ATTEMPTS) {
      this.otpStore.delete(cleanPhone)
      this.logger.warn(`Max attempts exceeded for phone: ${cleanPhone}`)
      return false
    }

    // Increment attempts
    otpData.attempts++

    // Verify code
    if (otpData.code === code) {
      // Success - remove from store
      this.otpStore.delete(cleanPhone)
      this.logger.log(`OTP verified successfully for phone: ${cleanPhone}`)
      return true
    } else {
      // Update attempts in store
      this.otpStore.set(cleanPhone, otpData)
      this.logger.warn(
        `Invalid OTP code for phone: ${cleanPhone}, attempts: ${otpData.attempts}`
      )
      return false
    }
  }

  /**
   * Clean up expired OTPs
   */
  private cleanupExpiredOtps(): void {
    const now = new Date()
    for (const [phone, otpData] of this.otpStore.entries()) {
      if (now > otpData.expiresAt) {
        this.otpStore.delete(phone)
      }
    }
  }

  /**
   * Get OTP info for testing purposes
   */
  getOtpInfo(phone: string): OtpData | undefined {
    return this.otpStore.get(phone)
  }

  /**
   * Clear all OTPs (for testing)
   */
  clearAllOtps(): void {
    this.otpStore.clear()
  }
}
