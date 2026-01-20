import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { TranslatableException } from "@/utils/exception"
import { JwtService } from "@nestjs/jwt"
import { UserService } from "@modules/user/user.service"
import { RequestOtpDto } from "./dto/request-otp.dto"
import { Lang } from "src/types/Lang"
import { VerifyOtpDto } from "./dto/verify-otp.dto"
import { RegisterDto } from "./dto/register.dto"
import { LoggerService } from "@common/logger/logger.service"
import { LoginDto } from "./dto/login.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { Client } from "src/modules/client/entities/client.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Repository } from "typeorm"
import { Role } from "src/types/Role"
import { UserStatus } from "src/types/User"
import { OtpService } from "./otp.service"
import { AuthUtilsService } from "./auth-utils.service"
import { Address } from "@modules/address/entities/address.entity"
// Legacy register-request flow removed per new spec
import { TelegramUserDto } from "./dto/telegram-user.dto"
import * as crypto from "crypto"
import { ConfigService } from "@nestjs/config"
import { User } from "@modules/user/entities/user.entity"
import { AuthCacheService } from "./auth-cache.service"
@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(Seller)
    private readonly sellerRepo: Repository<Seller>,
    @InjectRepository(Address)
    private readonly addressRepo: Repository<Address>,
    private readonly otpService: OtpService,
    private readonly authUtilsService: AuthUtilsService,
    private readonly logger: LoggerService,
    private readonly configService: ConfigService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly authCacheService: AuthCacheService
  ) {}

  async requestOtp(dto: RequestOtpDto, lang?: Lang) {
    await this.otpService.requestOtp(dto.phone, lang)
    return { success: true }
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const result = await this.otpService.verifyOtp(dto.phone, dto.otp)
    if (!result) return { verified: false }

    const user = await this.userService.findByPhone(dto.phone)
    if (user) {
      const otpToken = await this.jwtService.signAsync(
        { sub: dto.phone, purpose: "otp-verify" },
        { expiresIn: "10m" }
      )
      return { verified: true, otpToken }
    }
    return { verified: true }
  }

  async verifyOtpAndLoginOrRegister(phone: string, otp: string) {
    const isOtpValid = await this.otpService.verifyOtp(phone, otp)
    if (!isOtpValid) {
      throw new BadRequestException(
        "Tasdiqlash kodi noto'g'ri yoki muddati o'tgan"
      )
    }
    const user = await this.userService.findByPhone(phone)
    if (!user)
      throw new TranslatableException("errors.user_not_found", null, 400)
    user.status = UserStatus.AUTH
    await this.userService.update(user.id, user)
    if (user.isActive === false) {
      throw new TranslatableException("errors.user_blocked", null, 401)
    }

    // Optimized: Generate JWT and fetch user data in parallel
    const [token, leanUser] = await Promise.all([
      this.jwtService.signAsync({ sub: user.id }),
      this.userService.findOneForLoginResponse(user.id!), // fetch only lightweight relations
    ])

    const transformedUser =
      await this.userService.transformUserForResponse(leanUser)
    return { accessToken: token, user: transformedUser }
  }

  async getMe(userId: string) {
    const user = await this.userService.findOne(userId)
    const dto = await this.userService.transformUserForResponse(user)
    return {
      ...dto,
      telegramId: dto.telegramId ?? user.telegramId ?? null,
    }
  }

  async register(dto: RegisterDto) {
    const phone = dto.phone

    const existing = await this.userService.findByPhone(phone)
    if (existing) {
      throw new BadRequestException(
        "Bu telefon raqam allaqachon ro'yxatdan o'tgan"
      )
    }

    const isOtpValid = await this.otpService.verifyOtp(phone, dto.otpCode)
    if (!isOtpValid) {
      throw new BadRequestException(
        "Tasdiqlash kodi noto'g'ri yoki muddati o'tgan"
      )
    }

    let userEntity:
      | (Client & { user?: Client["user"] })
      | (Seller & { user?: Seller["user"] })
      | null = null

    switch (dto.role) {
      case Role.CLIENT:
      case undefined: {
        const clientUser = await this.userService.create({
          phone,
          name: dto.name,
          role: Role.CLIENT,
          password: dto.password.trim(),
          status: UserStatus.AUTH,
        })

        if (!clientUser) {
          throw new TranslatableException(
            "errors.operation_failed",
            { operation: "User creation" },
            400
          )
        }

        const client = await this.clientRepo.findOne({
          where: { user: { id: clientUser.id } },
          relations: ["user", "addresses"],
        })
        if (client?.addresses.length === 0) {
          await this.addressRepo.save({
            city: "",
            isPrimary: true,
            client: client,
          })
        }
        userEntity = client
        break
      }

      case Role.SELLER: {
        const sellerUser = await this.userService.create({
          phone,
          name: dto.name,
          role: Role.SELLER,
          password: dto.password.trim(),
          status: UserStatus.AUTH,
        })
        if (!sellerUser) {
          throw new TranslatableException(
            "errors.operation_failed",
            { operation: "User creation" },
            400
          )
        }

        const seller = await this.sellerRepo.findOne({
          where: { user: { id: sellerUser.id } },
          relations: ["user"],
        })
        userEntity = seller

        // Log API key generation
        this.logger.log("Auto-generated API key for new seller", {
          sellerUserId: sellerUser?.id,
        })
        break
      }

      default:
        throw new BadRequestException(
          "Invalid role. Only CLIENT or SELLER roles are allowed for registration"
        )
    }

    // 4️⃣ JWT yaratish
    const token = await this.jwtService.signAsync({
      sub: userEntity?.user?.id ?? (userEntity as any)?.id,
    })

    // To‘liq user bilan qayta yuklab, transform qilamiz
    const finalUserId = userEntity?.user?.id ?? (userEntity as any)?.id
    const userWithRelations = await this.userService.findOne(finalUserId)
    const transformedUser =
      await this.userService.transformUserForResponse(userWithRelations)

    return {
      accessToken: token,
      user: transformedUser,
    }
  }

  async login(dto: LoginDto) {
    let user = await this.authCacheService.getCachedUser(dto.phone)

    if (!user) {
      // Cache miss - fetch from database
      user = await this.userService.findByPhoneForLogin(dto.phone)
      if (user) {
        // Cache the user data for future requests
        await this.authCacheService.cacheUser(user as User)
      }
    }

    if (!user || !user.password) {
      throw new TranslatableException("errors.invalid_credentials", null, 401)
    }

    const isMatch = await this.authUtilsService.comparePasswordSecure(
      dto.password.trim(),
      user.password
    )

    if (!isMatch) {
      throw new TranslatableException("errors.invalid_credentials", null, 401)
    }
    if (user.isActive === false) {
      throw new TranslatableException("errors.user_blocked", null, 401)
    }

    // Optimized: Generate JWT and fetch user data in parallel
    const [token, leanUser] = await Promise.all([
      this.jwtService.signAsync({ sub: user.id }),
      this.userService.findOneForLoginResponse(user.id!), // fetch only lightweight relations
    ])

    const transformedUser =
      await this.userService.transformUserForResponse(leanUser)
    return { accessToken: token, user: transformedUser }
  }

  async generateToken(userId: string) {
    return await this.jwtService.signAsync({ sub: userId })
  }

  async resetPasswordByOtpCode(
    phone: string,
    otpCode: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    const isOtpValid = await this.otpService.verifyOtp(phone, otpCode)
    if (!isOtpValid) {
      throw new BadRequestException(
        "Tasdiqlash kodi noto'g'ri yoki muddati o'tgan"
      )
    }

    const user = await this.userService.findByPhone(phone)
    if (!user) {
      throw new TranslatableException("errors.user_not_found", null, 400)
    }

    const passwordHash = await this.authUtilsService.hashPassword(
      newPassword.trim()
    )
    await this.userService.updatePassword(user.id, passwordHash)
    if (user.status === UserStatus.GUEST) {
      await this.userService.markPhoneAsVerified(user.id)
    }
    return { success: true, message: "Parol muvaffaqiyatli yangilandi" }
  }

  /** Telegram Login Widget authentication */
  async loginWithTelegram(dto: TelegramUserDto) {
    const botToken = this.configService.get<string>("TELEGRAM_BOT_TOKEN")
    if (!botToken) {
      throw new BadRequestException("TELEGRAM_BOT_TOKEN is not configured")
    }

    // Build data-check-string from Telegram-provided fields only
    const telegramKeys = [
      "id",
      "first_name",
      "last_name",
      "username",
      "photo_url",
      "auth_date",
    ] as const
    const pairs = telegramKeys
      .filter((k) => (dto as any)[k] !== undefined && (dto as any)[k] !== null)
      .sort()
      .map((k) => `${k}=${(dto as any)[k]}`)
      .join("\n")

    const secret = crypto.createHash("sha256").update(botToken).digest()
    const computed = crypto
      .createHmac("sha256", secret)
      .update(pairs)
      .digest("hex")
    if (computed !== dto.hash) {
      throw new UnauthorizedException("Invalid Telegram signature")
    }

    const telegramId = String(dto.id)

    // Find or create user by telegramId
    let user = await this.userRepository.findOne({
      where: { telegramId },
      relations: ["client", "seller"],
    })

    if (!user) {
      const name =
        [dto.first_name, dto.last_name].filter(Boolean).join(" ") ||
        dto.username ||
        "Telegram User"
      const role = dto.role === "seller" ? Role.SELLER : Role.CLIENT

      user = this.userRepository.create({
        phone: telegramId,
        name,
        role,
        status: UserStatus.AUTH,
        telegramId,
      })
      user = await this.userRepository.save(user)

      if (role === Role.CLIENT) {
        await this.clientRepo.save(
          this.clientRepo.create({ user, isActive: true })
        )
      } else if (role === Role.SELLER) {
        await this.sellerRepo.save(
          this.sellerRepo.create({ user, balance: 0, totalSales: 0 })
        )
      }
    }

    const token = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
    })
    const transformedUser =
      await this.userService.transformUserForResponse(user)
    return { accessToken: token, user: transformedUser }
  }
}
