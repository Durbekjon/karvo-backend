import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  HttpException,
  HttpStatus,
  Optional,
} from "@nestjs/common"
import { TranslatableException } from "@/utils/exception"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { CreateUserDto } from "./dto/create-user.dto"
import { UpdateUserDto } from "./dto/update-user.dto"
import { User } from "./entities/user.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Client } from "@modules/client/entities/client.entity"
import { FacebookService } from "@modules/facebook/facebook.service"
import { Role } from "@/types/Role"
import { AuthUtilsService } from "@modules/auth/auth-utils.service"
import { ChangePasswordDto } from "@modules/user/dto/change-password.dto"
import { TokenService } from "@/modules/token/token.service"
import { Operator } from "@modules/operator/entities/operator.entity"
import { UpdateProfileDto } from "./dto/update-profile.dto"

type ChangePasswordResult =
  | {
      ok: true
      message: string
      data: { accessToken: string | null; user: any }
    }
  | {
      ok: false
      message: string
      retryAfterSeconds?: number
    }

const MAX_ATTEMPTS = 5
const BLOCK_MS = 5 * 60 * 1000
const pwAttemptStore = new Map<string, { count: number; until?: number }>()

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(Operator)
    private readonly operatorRepository: Repository<Operator>,
    private readonly facebookService: FacebookService,
    private readonly authUtilsService: AuthUtilsService,
    @Optional() private readonly tokenService?: TokenService
  ) {}

  private checkBlockOrThrow(userId: string): number | null {
    const now = Date.now()
    const state = pwAttemptStore.get(userId)
    if (state?.until && state.until > now) {
      const retryAfterSeconds = Math.ceil((state.until - now) / 1000)
      throw new HttpException(
        { ok: false, message: "password_change_blocked", retryAfterSeconds },
        HttpStatus.TOO_MANY_REQUESTS
      )
    }
    if (state?.until && state.until <= now) {
      pwAttemptStore.delete(userId)
    }
    return null
  }

  private addFail(userId: string) {
    const now = Date.now()
    const s = pwAttemptStore.get(userId) || { count: 0 }
    s.count += 1
    if (s.count >= MAX_ATTEMPTS) {
      s.count = 0
      s.until = now + BLOCK_MS
    }
    pwAttemptStore.set(userId, s)
  }

  private clearFails(userId: string) {
    pwAttemptStore.delete(userId)
  }

  private async issueAccessToken(user: User): Promise<string | null> {
    try {
      const payload = { sub: user.id, role: user.role }

      if (this.tokenService) {
        const ts: any = this.tokenService as any
        if (typeof ts.createAccessToken === "function") {
          return await ts.createAccessToken(payload)
        }
        if (typeof ts.generateAccessToken === "function") {
          return await ts.generateAccessToken(user.id, user.role)
        }
        if (typeof ts.signJwt === "function") {
          return await ts.signJwt(payload)
        }
        if (typeof ts.sign === "function") {
          return await ts.sign(payload)
        }
      }

      const utils: any = this.authUtilsService as any
      if (typeof utils.createAccessToken === "function") {
        return await utils.createAccessToken(payload)
      }
      if (typeof utils.generateAccessToken === "function") {
        return await utils.generateAccessToken(user.id, user.role)
      }
      if (typeof utils.signJwt === "function") {
        return await utils.signJwt(payload)
      }
      if (typeof utils.sign === "function") {
        return await utils.sign(payload)
      }

      return null
    } catch {
      return null
    }
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto
  ): Promise<ChangePasswordResult> {
    this.checkBlockOrThrow(userId)

    const { currentPassword, newPassword } = dto
    const user = await this.userRepository.findOne({ where: { id: userId } })
    if (!user)
      throw new TranslatableException("errors.user_not_found", null, 404)
    if (!user.password)
      throw new TranslatableException("errors.auth.password_not_set", null, 400)

    const ok = await this.authUtilsService.comparePassword(
      currentPassword,
      user.password
    )
    if (!ok) {
      this.addFail(userId)
      return { ok: false, message: "current_password_incorrect" }
    }

    const same = await this.authUtilsService.comparePassword(
      newPassword,
      user.password
    )
    if (same) {
      this.addFail(userId)
      return { ok: false, message: "new_password_must_differ_from_old" }
    }

    const hashed = await this.authUtilsService.hashPassword(newPassword.trim())
    await this.userRepository.update(user.id, { password: hashed })
    this.clearFails(userId)

    const freshUser = await this.findOne(user.id)
    const userDto = await this.transformUserForResponse(freshUser)
    const accessToken = await this.issueAccessToken(freshUser)

    return {
      ok: true,
      message: "Parol muvaffaqiyatli yangilandi",
      data: { accessToken, user: userDto },
    }
  }

  async create(createUserDto: CreateUserDto) {
    try {
      const existing = await this.userRepository.findOne({
        where: { phone: createUserDto.phone },
      })
      if (existing) {
        throw new TranslatableException(
          "errors.auth.phone_already_registered",
          null,
          400
        )
      }
      if (!createUserDto.password) {
        throw new TranslatableException(
          "errors.auth.password_required",
          null,
          400
        )
      }
      const hashedPassword = await this.authUtilsService.hashPassword(
        createUserDto.password.trim()
      )
      const user = this.userRepository.create({
        ...createUserDto,
        password: hashedPassword,
        telegramId: createUserDto.telegramId || undefined,
      })
      const savedUser = await this.userRepository.save(user)
      if (savedUser.role === Role.CLIENT) {
        await this.clientRepository.save(
          this.clientRepository.create({ user: savedUser, isActive: true })
        )
      }
      if (savedUser.role === Role.SELLER) {
        await this.sellerRepository.save(
          this.sellerRepository.create({
            user: savedUser,
            balance: 0,
            totalSales: 0,
            apiKey: this.facebookService.generateApiKey(),
          })
        )
      }
      if (savedUser.role === Role.OPERATOR) {
        // Do nothing for OPERATOR role
        await this.operatorRepository.save(
          this.operatorRepository.create({ user: savedUser, balance: 0 })
        )
      }
      await this.generateApiKeyForUser(savedUser.id, savedUser.role)
      return await this.findOne(savedUser.id)
    } catch (error: any) {
      if (error instanceof TranslatableException) throw error
      if (error instanceof BadRequestException) throw error
      if (error?.code === "23505") {
        throw new BadRequestException(
          `Ma'lumot takrorlanmoqda: ${
            error.detail || "Telefon raqami allaqachon mavjud"
          }`
        )
      }
      if (error?.code === "23502") {
        throw new BadRequestException(
          `Majburiy maydon to'ldirilmagan: ${error.column}`
        )
      }
      if (error?.code === "23514") {
        throw new BadRequestException(
          `Ma'lumot formati noto'g'ri: ${error.constraint}`
        )
      }
      throw new InternalServerErrorException(
        `Foydalanuvchini yaratishda xatolik: ${error?.message || "unknown"}`
      )
    }
  }

  async creatWithoutPassword(createUserDto: Partial<CreateUserDto>) {
    const existing = await this.userRepository.findOne({
      where: { phone: createUserDto.phone },
    })
    if (existing) {
      throw new BadRequestException(
        "Bu telefon raqam allaqachon ro‘yxatdan o‘tgan"
      )
    }
    const user = this.userRepository.create({
      ...createUserDto,
      telegramId:
        !createUserDto.telegramId ||
        createUserDto.telegramId === "" ||
        createUserDto.telegramId === null
          ? undefined
          : createUserDto.telegramId,
    })
    const savedUser = await this.userRepository.save(user)
    await this.generateApiKeyForUser(savedUser.id, savedUser.role)
    return await this.findOne(savedUser.id)
  }

  async findAll(query: any): Promise<{ data: User[]; total: number }> {
    try {
      const {
        role,
        status,
        isActive,
        search,
        sortBy = "createdAt",
        order = "DESC",
        page = 1,
        limit = 10,
      } = query
      //
      const qb = this.userRepository
        .createQueryBuilder("user")
        .leftJoinAndSelect("user.seller", "seller")
        .leftJoinAndSelect("user.client", "client")
        .leftJoinAndSelect("user.operator", "operator")
        .select([
          "user.id",
          "user.name",
          "user.phone",
          "user.role",
          "user.status",
          "user.isActive",
          "user.createdAt",
          "user.updatedAt",
          "user.telegramId",
          "seller.id",
          "seller.apiKey",
          "seller.facebookAdAccountId",
          "seller.coins",
          "client.id",
          "operator.id",
          "operator.balance",
          "operator.coin",
          "seller",
        ])

      if (role) qb.andWhere("user.role = :role", { role })
      if (status) qb.andWhere("user.status = :status", { status })
      if (isActive !== undefined && isActive !== null && isActive !== "") {
        qb.andWhere("user.isActive = :isActive", {
          isActive: isActive === "true" || isActive === true,
        })
      }
      if (search) {
        qb.andWhere("(LOWER(user.name) LIKE :s OR user.phone LIKE :s)", {
          s: `%${String(search).toLowerCase()}%`,
        })
      }

      const skip = (parseInt(page) - 1) * parseInt(limit)
      const [users, total] = await qb
        .orderBy(
          `user.${sortBy}`,
          order.toUpperCase() === "ASC" ? "ASC" : "DESC"
        )
        .skip(skip)
        .take(parseInt(limit))
        .getManyAndCount()

      return { data: users, total }
    } catch {
      throw new InternalServerErrorException(
        "Foydalanuvchilarni olishda xatolik yuz berdi"
      )
    }
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ["seller", "client", "operator"],
    })
    if (!user) throw new NotFoundException(`Foydalanuvchi topilmadi: ID ${id}`)
    return user
  }

  /**
   * Lightweight fetch used by auth/login to avoid loading heavy relations
   * (client -> cart, orders, etc). This keeps the login response fast
   * while still providing seller/operator balances for the UI.
   */
  async findOneForLoginResponse(id: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.seller", "seller")
      .leftJoinAndSelect("user.operator", "operator")
      .select([
        "user.id",
        "user.phone",
        "user.name",
        "user.role",
        "user.status",
        "user.isActive",
        "user.createdAt",
        "user.updatedAt",
        "user.telegramId",
        "seller.id",
        "seller.balance",
        "seller.coins",
        "seller.apiKey",
        "operator.id",
        "operator.balance",
      ])
      .where("user.id = :id", { id })
      .getOne()

    if (!user) throw new NotFoundException(`Foydalanuvchi topilmadi: ID ${id}`)

    return user
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id)
    const updatedData: any = { ...dto }
    if (dto.password) {
      updatedData.password = await this.authUtilsService.hashPassword(
        dto.password.trim()
      )
    }
    const isRoleChanging = dto.role && dto.role !== user.role
    const updated = this.userRepository.merge(user, updatedData)
    const savedUser = await this.userRepository.save(updated)
    if (isRoleChanging) {
      await this.generateApiKeyForUser(savedUser.id, savedUser.role)
    }
    return await this.findOne(savedUser.id)
  }

  async updateProfile(
    currentUserId: string,
    dto: UpdateProfileDto
  ): Promise<User> {
    const user = await this.findOne(currentUserId)

    const patch: Partial<User> = {}

    if (dto.name !== undefined) {
      const v = dto.name.trim()
      if (v.length > 0) patch.name = v
    }

    if (dto.phone !== undefined) {
      const v = dto.phone.trim()
      if (v.length > 0) patch.phone = v
    }

    if (dto.telegramId !== undefined) {
      const v = (dto.telegramId ?? "").trim()
      patch.telegramId = v.length > 0 ? v : undefined
    }

    if (Object.keys(patch).length > 0) {
      await this.userRepository.update(user.id, patch)
    }

    return await this.findOne(user.id)
  }

  async remove(id: string){
    const user = await this.findOne(id)
    if(!user) throw new NotFoundException(`Foydalanuvchi topilmadi: ID ${id}`)
    user.isActive = false
    await this.userRepository.save(user)
    return { success: true, message: "Foydalanuvchi o'chirildi"}
  }

  async blockOrUnblock(userId: string, isActive: boolean) {
    const user = await this.findOne(userId)
    if (!user)
      throw new TranslatableException("errors.user_not_found", null, 404)
    user.isActive = isActive
    await this.userRepository.save(user)
    return {
      message: `Foydalanuvchi ${!isActive ? "bloklandi" : "qayta faollashtirildi"}: ID ${userId}`,
    }
  }

  findByPhone(phone: string) {
    return this.userRepository.findOne({
      where: { phone },
      relations: ["seller", "client", "operator"],
      select: [
        "id",
        "phone",
        "name",
        "role",
        "status",
        "password",
        "isActive",
        "createdAt",
        "updatedAt",
      ],
    })
  }

  /**
   * Optimized method for login - only fetches essential fields without relations
   * This reduces database load and improves login performance
   */
  findByPhoneForLogin(phone: string) {
    return this.userRepository.findOne({
      where: { phone },
      select: [
        "id",
        "phone",
        "name",
        "role",
        "status",
        "password",
        "isActive",
        "createdAt",
        "updatedAt",
      ],
    })
  }

  async findByApiKey(apiKey: string): Promise<User | null> {
    let user = await this.userRepository.findOne({
      where: { seller: { apiKey } },
      relations: ["seller", "client", "operator"],
      select: [
        "id",
        "phone",
        "name",
        "role",
        "status",
        "isActive",
        "createdAt",
        "updatedAt",
        "telegramId",
      ],
    })

    if (!user) {
      user = await this.userRepository.findOne({
        where: { seller: { apiKey } },
        relations: ["seller", "client", "operator"],
        select: [
          "id",
          "phone",
          "name",
          "role",
          "status",
          "isActive",
          "createdAt",
          "updatedAt",
          "telegramId",
        ],
      })
    }

    return user
  }

  private async generateApiKeyForUser(
    userId: string,
    role: Role
  ): Promise<void> {
    if (role === Role.SELLER) {
      await this.generateApiKeyForSeller(userId)
    }
  }

  private async generateApiKeyForSeller(userId: string): Promise<void> {
    const seller = await this.sellerRepository.findOne({
      where: { user: { id: userId } },
    })
    if (seller) {
      if (!seller.apiKey) {
        await this.sellerRepository.update(seller.id, {
          apiKey: this.facebookService.generateApiKey(),
        })
      }
    } else {
      const user = await this.findOne(userId)
      await this.sellerRepository.save(
        this.sellerRepository.create({
          user,
          balance: 0,
          totalSales: 0,
          apiKey: this.facebookService.generateApiKey(),
        })
      )
    }
  }

  async transformUserForResponse(user: User): Promise<any> {
    const response: any = {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      status: user.status,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      telegramId: user.telegramId ?? null,
      balance: Number(user.seller?.balance) || Number(user.operator?.balance) || 0,
    }
    if (user.seller) {
      response.seller = {
        id: user.seller.id,
        balance: Number(user.seller.balance),
      }
    }
    return response
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    const result = await this.userRepository.update(userId, {
      password: hashedPassword,
    })
    if (result.affected === 0)
      throw new TranslatableException("errors.user_not_found", null, 404)
  }

  async markPhoneAsVerified(userId: string): Promise<void> {
    const result = await this.userRepository.update(userId, {
      status: "auth" as any,
    })
    if (result.affected === 0)
      throw new TranslatableException("errors.user_not_found", null, 404)
  }

  async getUserApiKey(
    userId: string
  ): Promise<{ apiKey: string; role: string; userId: string }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["seller", "client", "operator"],
    })
    if (!user)
      throw new TranslatableException("errors.user_not_found", null, 404)
    if (user.seller?.apiKey) {
      return { apiKey: user.seller.apiKey, role: user.role, userId: user.id }
    }
    throw new TranslatableException("errors.auth.no_api_key_found", null, 400)
  }
}
