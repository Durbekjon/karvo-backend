import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from "@nestjs/common"
import { CreateReferralLinkDto } from "./dto/create-referral-link.dto"
import { UpdateReferralLinkDto } from "./dto/update-referral-link.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { ReferralLink } from "./entities/referral-link.entity"
import { ReferralLinkClick } from "./entities/referral-link-click.entity"
import { Repository } from "typeorm"
import { Role } from "src/types/Role"
import { Lang } from "src/types/Lang"
import { Product } from "src/modules/product/entities/product.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { TranslatableException } from "@/utils/exception"
import { TelegramBotConnection } from "@modules/account-link/entities/telegram-bot-connection.entity"
import { ConfigService } from "@nestjs/config"
import { TelegramApiService } from "@modules/telegram-api/telegram-api.service"
import { StatsCacheService } from "@modules/stats/stats-cache.service"

@Injectable()
export class ReferralLinkService {
  constructor(
    @InjectRepository(ReferralLink) private repo: Repository<ReferralLink>,
    @InjectRepository(ReferralLinkClick)
    private clickRepo: Repository<ReferralLinkClick>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(Seller) private sellerRepo: Repository<Seller>,
    @InjectRepository(TelegramBotConnection)
    private botConnectionRepo: Repository<TelegramBotConnection>,
    private configService: ConfigService,
    private telegramApiService: TelegramApiService,
    private statsCacheService: StatsCacheService
  ) {}

  async create(
    dto: CreateReferralLinkDto,
    user: { userId: string; role: Role },
    lang: Lang
  ): Promise<ReferralLink> {
    if (!user || !user.userId) {
      throw new TranslatableException("access_denied", {}, 401)
    }

    if (user.role !== Role.SELLER) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const seller = await this.sellerRepo.findOne({
      where: { user: { id: user.userId } },
      relations: ["user"],
    })

    if (!seller) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const product = await this.productRepo.findOneOrFail({
      where: { id: dto.product.id },
    })
    if (dto.discountApplied > product.maxDiscountFromCommission) {
      throw new TranslatableException(
        "validation.max",
        { value: product.commissionAmount },
        400
      )
    }
    if(product.quantity < 1) {
      throw new TranslatableException("product.out_of_stock", {}, 400)
    }

    let code: string
    let link: string

    if (dto.code) {
      const existingLink = await this.repo.findOne({
        where: { code: dto.code },
      })

      if (existingLink) {
        throw new BadRequestException(
          `Code '${dto.code}' already exists. Please choose a different code.`
        )
      }

      code = dto.code
      link = dto.link || `https://karvo.uz/${lang.toLowerCase()}/oqim/${code}`
    } else {
      code = await this.generateUniqueCode()
      link = `https://karvo.uz/${lang}/oqim/${code}`
    }

    const referralLink = this.repo.create({
      title: dto.title,
      product,
      discountApplied: dto.discountApplied,
      link: link,
      code: code,
      seller,
    })

    const saved = await this.repo.save(referralLink)
    
    // Invalidate cache when new referral link is created
    await this.statsCacheService.invalidateStreamStatsCache()
    
    return saved
  }

  async findAll(lang?: string) {
    const referralLinks = await this.repo.find({
      relations: ["product", "product.translations", "seller", "seller.user"],
      where: { isArchived: false },
    })

    const data = referralLinks.map((link) => {
      const isValidLang =
        lang &&
        lang !== "undefined" &&
        lang.trim() !== "" &&
        ["en", "ru", "uz"].includes(lang)

      if (isValidLang && link.product) {
        const translation = link.product.translations?.find(
          (t) => t.lang === lang
        )
        return {
          id: link.id,
          title: link.title,
          link: link.link,
          code: link.code,
          clickCount: link.clickCount,
          discountApplied: link.discountApplied,
          earnedAmount: link.earnedAmount,
          paidAmount: link.paidAmount,
          createdAt: link.createdAt,
          product: {
            id: link.product.id,
            price: link.product.price,
            title: translation?.title || "",
            description: translation?.description || "",
          },
          seller: {
            id: link.seller.id,
            user: link.seller.user,
          },
        }
      } else {
        return {
          id: link.id,
          title: link.title,
          link: link.link,
          code: link.code,
          clickCount: link.clickCount,
          discountApplied: link.discountApplied,
          earnedAmount: link.earnedAmount,
          paidAmount: link.paidAmount,
          createdAt: link.createdAt,
          product: link.product
            ? {
                id: link.product.id,
                price: link.product.price,
                translations:
                  link.product.translations?.map((t) => ({
                    lang: t.lang,
                    title: t.title,
                    description: t.description,
                  })) || [],
              }
            : null,
          seller: {
            id: link.seller.id,
            user: link.seller.user,
          },
        }
      }
    })

    return {
      success: true,
      data,
    }
  }

  async findOne(id: string, user: { userId: string; role: Role }) {
    if (user.role !== Role.SELLER) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const seller = await this.sellerRepo.findOne({
      where: { user: { id: user.userId } },
    })

    if (!seller) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    return this.repo.findOne({
      where: { id, seller: { id: seller.id }, isArchived: false },
      relations: {
        product: true,
        seller: true,
      },
    })
  }

  async findLinkForClient(id: string, lang: Lang) {
    const link = await this.repo
      .createQueryBuilder("referralLink")
      .leftJoinAndSelect("referralLink.product", "product")
      .leftJoinAndSelect(
        "product.translations",
        "productTranslations",
        "productTranslations.lang = :lang",
        { lang }
      )
      .leftJoinAndSelect("referralLink.seller", "seller")
      .where("referralLink.id = :id", { id })
      .where("referralLink.isArchived = false")
      .getOne()

    if (!link) throw new TranslatableException("resource_not_found")
    link.clickCount += 1
    await this.repo.save(link)
    
    // Invalidate cache when clickCount is updated
    await this.statsCacheService.invalidateStreamStatsCache()

    return link
  }

  async findManagerLink(
    user: { userId: string; role: Role },
    page: number = 1,
    limit: number = 10
  ) {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: user.userId } },
      select: ["id"],
    })
    if (!seller) return { data: [], total: 0, page, limit }

    const qb = this.repo
      .createQueryBuilder("referralLink")
      .leftJoinAndSelect("referralLink.product", "product")
      .leftJoinAndSelect("product.images", "images")
      .where("referralLink.sellerId = :sellerId", { sellerId: seller.id })
      .orderBy("referralLink.createdAt", "DESC")
      .andWhere("referralLink.isArchived = false")
      .skip((page - 1) * limit)
      .take(limit)

    const [data, total] = await qb.getManyAndCount()
    return { data, total, page, limit }
  }

  async update(
    id: string,
    updateReferralLinkDto: UpdateReferralLinkDto,
    user: { userId: string; role: Role }
  ) {
    if (user.role !== Role.SELLER) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const seller = await this.sellerRepo.findOne({
      where: { user: { id: user.userId } },
    })

    if (!seller) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const referralLink = await this.repo.findOne({
      where: { id },
      relations: ["seller"],
    })

    if (!referralLink) {
      throw new TranslatableException(
        "resource_not_found",
        { value: `Referral link ${id}` },
        404
      )
    }

    if (referralLink.seller.id !== seller.id) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const updated = this.repo.merge(referralLink, updateReferralLinkDto)
    const saved = await this.repo.save(updated)
    
    // Invalidate cache when referral link is updated
    await this.statsCacheService.invalidateStreamStatsCache()
    
    return saved
  }

  async findBySellerId(
    sellerId: string,
    lang?: string,
    page: number = 1,
    limit: number = 10
  ) {
    const [items, total] = await this.repo
      .createQueryBuilder("referralLink")
      .leftJoinAndSelect("referralLink.product", "product")
      .leftJoinAndSelect("product.translations", "translations")
      .where("referralLink.sellerId = :sellerId", { sellerId })
      .where("referralLink.isArchived = false")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount()

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async remove(id: string, user: { userId: string; role: Role }) {
    if (user.role !== Role.SELLER) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const seller = await this.sellerRepo.findOne({
      where: { user: { id: user.userId } },
      relations: { referralLinks: true },
    })

    if (!seller) {
      throw new TranslatableException("insufficient_permissions", {}, 403)
    }

    const referralLink = seller.referralLinks.find((link) => link.id === id)

    if (!referralLink) {
      throw new TranslatableException(
        "resource_not_found",
        { value: `Referral link ${id}` },
        404
      )
    }

    await this.repo.update(id, { isArchived: true })
    
    // Invalidate cache when referral link is deleted/archived
    await this.statsCacheService.invalidateStreamStatsCache()
    
    return { message: `ReferralLink with id ${id} has been removed` }
  }

  async incrementClickCount(
    id: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    const referralLink = await this.repo.findOne({ where: { id } })

    if (!referralLink) {
      throw new TranslatableException(
        "resource_not_found",
        { value: `Referal link ${id}` },
        404
      )
    }

    // Increment clickCount (backward compatibility)
    referralLink.clickCount += 1
    await this.repo.save(referralLink)

    // Log click to tracking table (for period-based statistics)
    const click = this.clickRepo.create({
      referralLink: referralLink,
      ipAddress,
      userAgent,
    })
    await this.clickRepo.save(click)

    // Invalidate cache when clickCount is updated
    await this.statsCacheService.invalidateStreamStatsCache()
  }

  async deleteReferralLinkAsAdminById(id: string) {
    const referralLink = await this.repo.findOne({ where: { id } })
    if (!referralLink) {
      throw new TranslatableException(
        "resource_not_found",
        { value: `Referal link ${id}` },
        404
      )
    }
    await this.repo.update({ id }, { isArchived: true })
    
    // Invalidate cache when referral link is deleted/archived by admin
    await this.statsCacheService.invalidateStreamStatsCache()
    
    return { message: `ReferralLink with id ${id} has been removed` }
  }
  /**
   * Send AD to Telegram bot
   */
  async sentADtoTelegramBot(userId: string, refId: string, lang: Lang = Lang.UZ) {
    // 1) tekshir: seller borligi
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
    })
    if (!seller) throw new ForbiddenException()

    // 2) tekshir: bot bilan ulanmagan bo'lsa rad etish
    const isConnectedWithTelegramBot = await this.botConnectionRepo.findOne({
      where: {
        seller: {
          id: seller.id,
        },
      },
    })
    if (!isConnectedWithTelegramBot) {
      throw new TranslatableException(
        "errors.insufficient_permissions",
        { reason: "Not connected with telegram bot" },
        403
      )
    }

    // 3) tekshir: referal link mavjudligi
    const referralLink = await this.repo.findOne({
      where: { id: refId },
    })
    if (!referralLink) {
      throw new TranslatableException(
        "errors.validation_errors.referral_not_exist",
        null,
        400
      )
    }

    // 4) mahsulotni oling (translations va images bilan)
    const product = await this.productRepo.findOne({
      where: { id: referralLink.product.id },
      relations: ["translations", "images"],
    })
    if (!product) {
      throw new TranslatableException(
        "errors.validation_errors.product_not_exist",
        null,
        400
      )
    }

    // 5) video faylni topish: avvalo youtubeVideoUrl, keyin images ichidan topilgan video
    const foundImageVideo = product.youtubeVideoUrl

    // 6) foto (aslida birinchi image ishlatiladi, agar bo'lmasa undefined)
    const messagePhotoUrl = product.images?.[0]?.url || undefined

    // 7) xabar matni: til bo'yicha mos tarjimani tanlash (uz -> ru -> en -> birinchi mavjud)
    const preferredLangs = ["uz", "ru", "en"]
    const pickedTranslation = (product.translations || []).find((t) =>
      preferredLangs.includes((t as any).lang)
    ) ||
      product.translations?.[0] || { title: "", description: "" }

    // Clean HTML tags from description (Telegram only supports specific HTML tags)
    const cleanDescription = this.stripUnsupportedHtmlTags(
      pickedTranslation.description || ""
    )

    try {
      return await this.sendTelegramAd(
        isConnectedWithTelegramBot.telegramId,
        pickedTranslation.title + "\n" + cleanDescription,
        messagePhotoUrl,
        foundImageVideo,
        product.price,
        referralLink.link
      )
    } catch (error) {
      return { message: "AD sent failed" }
    }
    // return { message: "AD sent successfully" }
  }

  private async generateUniqueCode(): Promise<string> {
    let code: string
    let isUnique = false
    let attempts = 0
    const maxAttempts = 10

    do {
      code = Math.floor(100000 + Math.random() * 900000).toString()

      const existingLink = await this.repo.findOne({
        where: { code },
      })

      isUnique = !existingLink
      attempts++

      if (attempts >= maxAttempts) {
        throw new BadRequestException(
          "Unable to generate unique code after multiple attempts"
        )
      }
    } while (!isUnique)

    return code
  }

  private async sendTelegramAd(
    telegramId: string,
    messageText: string,
    messagePhotoUrl: string | undefined,
    messageVideoUrl: string | undefined,
    price: number,
    productUrl: string
  ) {
    return await this.telegramApiService.sendAd({
      telegramId,
      messageText,
      messagePhotoUrl,
      messageVideoUrl,
      price: price.toString(),
      productUrl,
    })
  }

  /**
   * Strip unsupported HTML tags from text
   * Telegram only supports: <b>, <strong>, <i>, <em>, <u>, <ins>, <s>, <strike>, <del>, <a>, <code>, <pre>
   */
  private stripUnsupportedHtmlTags(text: string): string {
    if (!text) return ""
    
    // Remove unsupported tags like <p>, <div>, <span>, etc. but keep their content
    return text
      .replace(/<p[^>]*>/gi, '\n') // Replace <p> with newline
      .replace(/<\/p>/gi, '\n') // Replace </p> with newline
      .replace(/<div[^>]*>/gi, '\n') // Replace <div> with newline
      .replace(/<\/div>/gi, '') // Remove </div>
      .replace(/<span[^>]*>/gi, '') // Remove <span>
      .replace(/<\/span>/gi, '') // Remove </span>
      .replace(/<br\s*\/?>/gi, '\n') // Convert <br> to newline
      .replace(/<[^>]+>/g, '') // Remove any remaining HTML tags
      .replace(/\n\s*\n\s*\n/g, '\n\n') // Replace multiple newlines with double newline
      .trim() // Trim whitespace
  }
}
