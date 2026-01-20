import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common"
import { LoggerService } from "@common/logger/logger.service"
import { TranslatableException } from "@/utils/exception"
import { CreateProductDto } from "./dto/create-product.dto"
import { CreateProductSimpleDto } from "./dto/create-product-simple.dto"
import { UpdateProductDto } from "./dto/update-product.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { Product } from "./entities/product.entity"
import { Repository, DataSource, DeepPartial } from "typeorm"
import { v4 as uuidv4 } from "uuid"
import { ProductImage } from "src/modules/product-image/entities/product-image.entity"
import { ProductPropertyValue } from "src/modules/product-property-value/entities/product-property-value.entity"
import { ProductTranslation } from "src/modules/product-translation/entities/product-translation.entity"
import { Subcategory } from "src/modules/subcategory/entities/subcategory.entity"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { Property } from "src/modules/property/entities/property.entity"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"
import {
  isValidLanguage,
  getValidLanguage,
  LANGUAGE_MESSAGES,
} from "src/utils/lang-validator"
import { ImageUploadService } from "src/modules/image-upload/image-upload.service"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { ReferralLinkClick } from "src/modules/referral-link/entities/referral-link-click.entity"
import { ImageDeletionService } from "src/common/services/image-deletion.service"
import isUUID from "validator/lib/isUUID"
import { Inject } from "@nestjs/common"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import * as crypto from "crypto"
import { User } from "../user/entities/user.entity"
import { Seller } from "../seller/entities/seller.entity"
import { ProductSeller } from "./entities/product-seller.entity"

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,

    @InjectRepository(ProductTranslation)
    private readonly productTranslationRepo: Repository<ProductTranslation>,

    @InjectRepository(ProductImage)
    private readonly productImageRepo: Repository<ProductImage>,

    @InjectRepository(ProductPropertyValue)
    private readonly propductPropRepo: Repository<ProductPropertyValue>,

    @InjectRepository(Subcategory)
    private readonly subcategoryRepo: Repository<Subcategory>,

    @InjectRepository(Property)
    private readonly propertyRepo: Repository<Property>,

    @InjectRepository(PropertyValue)
    private readonly propertyValueRepo: Repository<PropertyValue>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>, // ✅ alohida qildik

    @InjectRepository(ReferralLink)
    private readonly referralLinkRepo: Repository<ReferralLink>, // ✅ alohida qildik

    @InjectRepository(ReferralLinkClick)
    private readonly referralLinkClickRepo: Repository<ReferralLinkClick>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Seller)
    private readonly sellerRepo: Repository<Seller>,

    @InjectRepository(ProductSeller)
    private readonly productSellerRepo: Repository<ProductSeller>,

    private readonly dataSource: DataSource,
    private readonly imageUploadService: ImageUploadService,
    private readonly imageDeletionService: ImageDeletionService,
    private readonly logger: LoggerService,
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService
  ) {}

  private readonly CACHE_TTL = 60 // 1 minute in seconds
  private readonly CACHE_PREFIX = {
    PRODUCTS_LIST: "product:list:",
    PRODUCT_DETAIL: "product:detail:",
  }
  private readonly CACHE_PREFIX_REFERRAL = "product:referral:"

  /**
   * Generate UUID
   */
  private generateUUID(): string {
    return uuidv4()
  }

  /**
   * Generate cache key for product detail
   */
  private generateDetailCacheKey(
    id: string,
    acceptLanguage?: string,
    referralCode?: string
  ): string {
    const params = {
      id,
      lang: acceptLanguage || "all",
      referralCode: referralCode || "",
    }
    const keyString = JSON.stringify(params)
    const hash = crypto.createHash("md5").update(keyString).digest("hex")
    return `${this.CACHE_PREFIX.PRODUCT_DETAIL}${hash}`
  }

  /**
   * Generate cache key for product list (RBAC-safe)
   */
  private generateListCacheKey(
    acceptLanguage?: string,
    filters: {
      categoryId?: string
      categoryIds?: string[]
      subcategoryId?: string
      search?: string
      isNew?: boolean
      isPopular?: boolean
      page?: number
      limit?: number
      minPrice?: number
      maxPrice?: number
      inStock?: boolean
      isArchived?: boolean
    } = {},
    userRole?: string
  ): string {
    const params = {
      lang: acceptLanguage || "all",
      ...filters,
      role: userRole || "public",
    }
    const keyString = JSON.stringify(params)
    const hash = crypto.createHash("md5").update(keyString).digest("hex")
    return `${this.CACHE_PREFIX.PRODUCTS_LIST}${hash}`
  }

  /**
   * Generate cache key for referral-code based detail
   */
  private generateReferralCacheKey(
    referralCode: string,
    acceptLanguage?: string
  ): string {
    const params = {
      referralCode,
      lang: acceptLanguage || "all",
    }
    const keyString = JSON.stringify(params)
    const hash = crypto.createHash("md5").update(keyString).digest("hex")
    return `${this.CACHE_PREFIX_REFERRAL}${hash}`
  }

  /**
   * Best-effort logging of referral link clicks.
   * Guards against missing ids (which would otherwise insert NULL and fail).
   */
  private async logReferralLinkClick(
    referralLinkId?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    if (!referralLinkId) return

    try {
      await this.referralLinkClickRepo.insert({
        referralLinkId,
        // Explicitly set relation to ensure FK column is populated
        referralLink: { id: referralLinkId } as ReferralLink,
        ipAddress,
        userAgent,
      })
    } catch (error) {
      // Do not block main flow; just record for diagnostics
      this.logger.warn?.(
        `[ProductService] Failed to log referral click for ${referralLinkId}: ${error?.message ?? error}`
      )
    }
  }

  /**
   * Invalidate all product caches
   */
  private async invalidateProductCache(): Promise<void> {
    await Promise.all([
      this.cacheService.delPrefix(this.CACHE_PREFIX.PRODUCTS_LIST),
      this.cacheService.delPrefix(this.CACHE_PREFIX.PRODUCT_DETAIL),
    ])
  }

  /**
   * Helper method to find translation by language with fallback
   */
  private findTranslation<T extends { lang: string }>(
    translations: T[] | undefined,
    lang: string
  ): T | undefined {
    if (!translations?.length) return undefined

    return (
      translations.find((t) => t.lang === lang) ||
      translations.find((t) => t.lang === "uz") ||
      translations[0]
    )
  }

  async create(dto: CreateProductDto, acceptLanguage?: string) {
    const { subcategoryId, sellerIds } = dto

    // ============================================
    // VALIDATION PHASE (outside transaction - read-only)
    // ============================================

    // 1. Subcategory validation
    if (subcategoryId) {
      const subcategory = await this.subcategoryRepo.findOne({
        where: { id: subcategoryId },
        relations: ["category"],
      })
      if (!subcategory) {
        throw new NotFoundException(
          `Subcategory with ID ${subcategoryId} not found`
        )
      }
    }

    // 2. Property values validation (parallel)
    const propertyValidationPromises: Promise<void>[] = []
    if (dto.propertyValues && dto.propertyValues.length > 0) {
      for (const pv of dto.propertyValues) {
        propertyValidationPromises.push(
          (async () => {
            const [property, value] = await Promise.all([
              this.propertyRepo.findOne({ where: { id: pv.propertyId } }),
              this.propertyValueRepo.findOne({ where: { id: pv.valueId } }),
            ])

            if (!property) {
              throw new TranslatableException(
                "errors.resource_not_found",
                { resource: "Property", id: pv.propertyId },
                404
              )
            }

            if (!value) {
              throw new TranslatableException(
                "errors.resource_not_found",
                { resource: "Property value", id: pv.valueId },
                404
              )
            }
          })()
        )
      }
    }

    // 3. Seller validation
    let validatedSellers: Seller[] = []
    if (sellerIds && sellerIds.length > 0) {
      const sellers = await this.sellerRepo.find({
        where: sellerIds.map((id) => ({ id })),
      })

      const foundSellerIds = sellers.map((seller) => seller.id)
      const missingSellerIds = sellerIds.filter(
        (id) => !foundSellerIds.includes(id)
      )

      if (missingSellerIds.length > 0) {
        throw new TranslatableException(
          "errors.seller.not_found",
          {
            ids: missingSellerIds.join(", "),
            count: missingSellerIds.length,
          },
          404
        )
      }

      validatedSellers = sellers
    }

    // Wait for all property validations to complete
    await Promise.all(propertyValidationPromises)

    // ============================================
    // CREATION PHASE (inside transaction)
    // ============================================
    return await this.dataSource
      .transaction(async (manager) => {
        // Prepare product data
        const productData: DeepPartial<Product> = {
          price: Number(dto.price || 0),
          quantity: Number(dto.quantity || 0),
          commissionAmount: Number(dto.commissionAmount || 0),
          maxDiscountFromCommission: Number(dto.maxDiscountFromCommission || 0),
          youtubeVideoUrl: dto.youtubeVideoUrl,
          discountPrice: dto.discountPrice ? Number(dto.discountPrice) : null,
          isNew: dto.isNew || false,
          isPopular: dto.isPopular || false,
          isFeatured: dto.isFeatured || false,
          isArchived: dto.isArchived || false,
        }

        if (subcategoryId) {
          productData.subcategory = { id: subcategoryId }
        }

        // Create and save product
        const product = manager.create(Product, productData)
        const savedProduct = await manager.save(Product, product)

        if (!savedProduct || !savedProduct.id) {
          throw new TranslatableException(
            "errors.operation_failed",
            { operation: "Product save" },
            500
          )
        }

        // Create all related entities in parallel using Promise.all
        const creationPromises: Promise<any>[] = []

        // Translations
        if (dto.translations && dto.translations.length > 0) {
          const translations = dto.translations.map((t) =>
            manager.create(ProductTranslation, {
              ...t,
              product: { id: savedProduct.id },
            })
          )
          creationPromises.push(manager.save(ProductTranslation, translations))
        }

        // Images
        if (dto.images && dto.images.length > 0) {
          const images = dto.images.map((img) =>
            manager.create(ProductImage, {
              ...img,
              product: { id: savedProduct.id },
            })
          )
          creationPromises.push(manager.save(ProductImage, images))
        }

        // Property values
        if (dto.propertyValues && dto.propertyValues.length > 0) {
          const propertyValues = dto.propertyValues.map((pv) =>
            manager.create(ProductPropertyValue, {
              product: { id: savedProduct.id },
              property: { id: pv.propertyId },
              value: { id: pv.valueId },
            })
          )
          creationPromises.push(
            manager.save(ProductPropertyValue, propertyValues)
          )
        }

        // Seller relationships
        if (validatedSellers.length > 0) {
          const productSellers = validatedSellers.map((seller) =>
            manager.create(ProductSeller, {
              product: { id: savedProduct.id },
              seller: { id: seller.id },
            })
          )
          creationPromises.push(manager.save(ProductSeller, productSellers))
        }

        // Execute all creations in parallel
        await Promise.all(creationPromises)

        // Return the created product (cache invalidation happens outside transaction)
        return savedProduct.id
      })
      .then(async (productId) => {
        // Invalidate cache after transaction commits
        await this.invalidateProductCache()

        // Return full product data
        return this.findOne(productId, acceptLanguage)
      })
      .catch((error) => {
        this.logger.error("Product creation error", { error: String(error) })
        throw error
      })
  }

  async findAll(
    acceptLanguage?: string,
    filters: {
      categoryId?: string
      categoryIds?: string[]
      subcategoryId?: string
      search?: string
      isNew?: boolean
      isPopular?: boolean
      page?: number
      limit?: number
      minPrice?: number
      maxPrice?: number
      inStock?: boolean
      isArchived?: boolean
    } = {},
    user?: { userId: string }
  ) {
    const {
      categoryId,
      categoryIds,
      subcategoryId,
      search,
      isNew,
      isPopular,
      page = 1,
      limit = 10,
      minPrice,
      maxPrice,
      inStock,
      isArchived,
    } = filters

    // Ensure page and limit are valid numbers
    const pageNum = Number(page) || 1
    const limitNum = Number(limit) || 10

    // Get user role for RBAC-safe caching
    let userRole: string | undefined = undefined
    if (user) {
      const dbUser = await this.userRepo.findOne({
        where: { id: user.userId },
        select: ["role"],
      })
      userRole = dbUser?.role
    }

    // Check cache first (RBAC-safe: different cache keys for different roles)
    const cacheKey = this.generateListCacheKey(
      acceptLanguage,
      filters,
      userRole
    )
    const cached = await this.cacheService.get<any>(cacheKey)
    if (cached) {
      return cached
    }

    // Optimized query: Remove property joins for list queries (not needed in response)
    // Property values are only needed in findOne (detail view)
    const query = this.repo
      .createQueryBuilder("product")
      .leftJoinAndSelect("product.translations", "translations")
      .leftJoinAndSelect("product.images", "images")
      .leftJoinAndSelect("product.subcategory", "subcategory")
      .leftJoinAndSelect("subcategory.translations", "subcategoryTranslations")
      .leftJoinAndSelect("subcategory.category", "category")
      .leftJoinAndSelect("category.translations", "categoryTranslations")
    // Removed property joins - not used in list response, saves significant query time

    // Track if we need to sort for seller (for in-memory sorting later)
    let isSellerQuery = false
    if (user && userRole) {
      if (userRole === "admin") {
        query.leftJoinAndSelect("product.productSellers", "productSellers")
        query.leftJoinAndSelect("productSellers.seller", "seller")
        query.leftJoinAndSelect("seller.user", "user")
        isSellerQuery = true
      }
      if (userRole === "seller") {
        const dbUser = await this.userRepo.findOne({
          where: { id: user.userId },
          relations: ["seller"],
        })
        const sellerId = dbUser?.seller?.id
        if (sellerId) {
          isSellerQuery = true
          // Load only productSellers for this specific seller
          // This ensures we only get products that belong to this seller in the relation
          query.leftJoinAndSelect(
            "product.productSellers",
            "productSellers",
            "productSellers.sellerId = :sellerId",
            { sellerId }
          )
          // Filter out products that belong to other sellers
          // Only show products that either:
          // 1. Belong to this seller (productSellers.sellerId = :sellerId)
          // 2. Don't belong to any seller (NOT EXISTS product_sellers)
          query.andWhere(
            `(productSellers.sellerId = :sellerId OR NOT EXISTS (
              SELECT 1 FROM product_sellers ps 
              WHERE ps."productId" = product.id
            ))`,
            { sellerId }
          )
          query.addOrderBy("product.createdAt", "DESC")
        }
      }
    } else {
      query.andWhere((qb) =>
        qb.where(
          "NOT EXISTS (" +
            'SELECT 1 FROM product_sellers ps WHERE ps."productId" = product.id' +
            ")"
        )
      )
    }

    if (minPrice !== undefined && typeof minPrice === "number") {
      query.andWhere("product.price >= :minPrice", { minPrice })
    }

    if (maxPrice !== undefined && typeof maxPrice === "number") {
      query.andWhere("product.price <= :maxPrice", { maxPrice })
    }

    // Filter by stock availability
    if (inStock === true) {
      query.andWhere("product.quantity > 0")
    }

    // Filter by archived status
    if (isArchived !== undefined) {
      query.andWhere("product.isArchived = :isArchived", { isArchived })
    }

    if (Array.isArray(categoryIds) && categoryIds.length > 0) {
      query.andWhere("category.id IN (:...categoryIds)", { categoryIds })
    } else if (categoryId) {
      query.andWhere("category.id = :categoryId", { categoryId })
    }

    if (subcategoryId) {
      query.andWhere("subcategory.id = :subcategoryId", {
        subcategoryId,
      })
    }

    if (search) {
      query.andWhere("translations.title ILIKE :search", {
        search: `%${search}%`,
      })
    }

    // Special shortcuts
    let isNewProductIds: string[] | null = null
    if (isNew === true) {
      // For admin/seller queries with productSellers, TypeORM uses DISTINCT automatically
      // which can cause issues with take() when products have multiple productSellers
      // Solution: First get product IDs, then fetch full products with relations
      if (isSellerQuery) {
        // Create a separate query to get product IDs without DISTINCT issues
        const productIdsQuery = this.repo
          .createQueryBuilder("product")
          .select("product.id", "id")
          .orderBy("product.createdAt", "DESC")
          .take(Math.min(limitNum, 10))

        // Apply all the same filters to the ID query
        if (minPrice !== undefined && typeof minPrice === "number") {
          productIdsQuery.andWhere("product.price >= :minPrice", { minPrice })
        }
        if (maxPrice !== undefined && typeof maxPrice === "number") {
          productIdsQuery.andWhere("product.price <= :maxPrice", { maxPrice })
        }
        if (inStock === true) {
          productIdsQuery.andWhere("product.quantity > 0")
        }
        if (Array.isArray(categoryIds) && categoryIds.length > 0) {
          productIdsQuery
            .leftJoin("product.subcategory", "subcategory")
            .leftJoin("subcategory.category", "category")
            .andWhere("category.id IN (:...categoryIds)", { categoryIds })
        } else if (categoryId) {
          productIdsQuery
            .leftJoin("product.subcategory", "subcategory")
            .leftJoin("subcategory.category", "category")
            .andWhere("category.id = :categoryId", { categoryId })
        }
        if (subcategoryId) {
          productIdsQuery
            .leftJoin("product.subcategory", "subcategory")
            .andWhere("subcategory.id = :subcategoryId", { subcategoryId })
        }
        if (search) {
          productIdsQuery
            .leftJoin("product.translations", "translations")
            .andWhere("translations.title ILIKE :search", {
              search: `%${search}%`,
            })
        }

        // For admin, don't filter out products with productSellers
        // For seller, the main query already has the filter

        const productIdsResult = await productIdsQuery.getRawMany()
        isNewProductIds = productIdsResult.map((r: any) => r.id)

        // Now filter the main query by these IDs
        if (isNewProductIds.length > 0) {
          query.andWhere("product.id IN (:...ids)", { ids: isNewProductIds })
        } else {
          // No products found, return empty result
          query.andWhere("1 = 0") // Force no results
        }
      } else {
        // For non-seller queries, use the simple approach
        query.orderBy("product.createdAt", "DESC")
        query.take(Math.min(limitNum, 10))
      }
    }
    // Store popularIds for later use in reordering
    let popularIds: string[] | null = null
    if (isPopular === true) {
      // Return top ordered products (most sold) - up to 12
      const POPULAR_PRODUCTS_LIMIT = 12

      // Optimized: Get product IDs ordered by total sold quantity in delivered orders
      // Use inner join for better performance
      const popularIdsRows = await this.orderItemRepo
        .createQueryBuilder("oi")
        .innerJoin("oi.order", "o")
        .innerJoin("oi.product", "p")
        .select("p.id", "productId")
        .addSelect("SUM(oi.quantity)", "totalSold")
        .where("o.status = :delivered", { delivered: "delivered" })
        .groupBy("p.id")
        .orderBy("SUM(oi.quantity)", "DESC")
        .limit(POPULAR_PRODUCTS_LIMIT)
        .getRawMany()

      popularIds = popularIdsRows.map((r: any) => r.productId)

      // If stock filter is required, filter IDs by products that are in stock
      if (inStock === true && popularIds.length > 0) {
        const inStockIds = await this.repo
          .createQueryBuilder("p")
          .select(["p.id"])
          .where("p.id IN (:...ids)", { ids: popularIds })
          .andWhere("p.quantity > 0")
          .getMany()
        const inStockSet = new Set(inStockIds.map((x) => x.id))
        popularIds = popularIds.filter((id) => inStockSet.has(id))
      }

      // If still empty (no delivered sales yet), fallback to newest products (or in-stock newest)
      if (popularIds.length === 0) {
        const fallbackRows = await this.repo
          .createQueryBuilder("p")
          .select(["p.id"])
          .where(inStock === true ? "p.quantity > 0" : "1=1")
          .orderBy("p.createdAt", "DESC")
          .limit(POPULAR_PRODUCTS_LIMIT)
          .getMany()
        popularIds = fallbackRows.map((r) => r.id)
      }

      if (popularIds.length === 0) {
        return {
          success: true,
          data: [],
          total: 0,
          page: 1,
          limit: POPULAR_PRODUCTS_LIMIT,
        }
      }

      query.andWhere("product.id IN (:...ids)", { ids: popularIds })
      // We will preserve the popularity order in-memory after fetching using popularIds
    } else {
      if (isNew !== undefined) {
        // query.andWhere("product.isNew = :isNew", { isNew })
      }

      if (isPopular !== undefined) {
        // query.andWhere("product.isPopular = :isPopular", { isPopular })
      }

      query.skip((pageNum - 1) * limitNum).take(limitNum)
    }

    const res = await query.getManyAndCount()
    const products = res[0]
    let total = res[1]
    let finalLimit = limit

    // Preserve popularity order for isPopular=true by reordering results as per ids list
    let finalProducts = products
    if (isPopular === true) {
      const POPULAR_PRODUCTS_LIMIT = 12
      const idToProduct = new Map(products.map((p) => [p.id, p]))

      // Optimized: Use the already-fetched popularIds from earlier query instead of re-querying
      // The popularIds were already calculated and filtered above, so we can use them directly
      // Only reorder if we have the original popularIds list
      if (popularIds && popularIds.length > 0) {
        // Filter to only include products we actually fetched
        const orderedIds = popularIds.filter((id) => idToProduct.has(id))

        // If some fetched products are missing from popularIds (shouldn't happen, but safety check)
        const missingIds = Array.from(idToProduct.keys()).filter(
          (id) => !orderedIds.includes(id)
        )
        const allOrderedIds = [...orderedIds, ...missingIds]

        finalProducts = allOrderedIds
          .map((id) => idToProduct.get(id))
          .filter(Boolean) as typeof products
      } else {
        // Fallback: if popularIds wasn't set, use original order
        finalProducts = products
      }

      // Enforce limit and update meta
      finalProducts = finalProducts.slice(0, POPULAR_PRODUCTS_LIMIT)
      total = finalProducts.length
      finalLimit = POPULAR_PRODUCTS_LIMIT
    }

    // Preserve order for isNew when admin/seller queries with product IDs
    if (
      isNew === true &&
      isSellerQuery &&
      isNewProductIds &&
      isNewProductIds.length > 0
    ) {
      // Reorder products to match the original ID order
      const idToProduct = new Map(finalProducts.map((p) => [p.id, p]))
      finalProducts = isNewProductIds
        .map((id) => idToProduct.get(id))
        .filter(Boolean) as typeof finalProducts
      total = finalProducts.length
      finalLimit = Math.min(limitNum, 10)
    }

    // Sort products for seller: products belonging to seller first, then by createdAt DESC
    if (isSellerQuery) {
      const productsToSort =
        isPopular === true
          ? finalProducts
          : isNew === true && isNewProductIds
            ? finalProducts
            : products
      finalProducts = [...productsToSort].sort((a, b) => {
        // Check if product has productSellers relation (belongs to seller)
        const aHasSeller = a.productSellers && a.productSellers.length > 0
        const bHasSeller = b.productSellers && b.productSellers.length > 0

        // Products with seller come first (0), others come after (1)
        if (aHasSeller && !bHasSeller) return -1
        if (!aHasSeller && bHasSeller) return 1

        // If both have same seller status, sort by createdAt DESC
        const aDate = new Date(a.createdAt).getTime()
        const bDate = new Date(b.createdAt).getTime()
        return bDate - aDate
      })
    }

    const source =
      isPopular === true
        ? finalProducts
        : isSellerQuery
          ? finalProducts
          : products
    const data = source.map((product) => {
      const validLang = isValidLanguage(acceptLanguage)

      if (validLang) {
        // Bitta tilda qaytarish
        const translation = this.findTranslation(
          product.translations,
          acceptLanguage!
        )
        const subcategoryTranslation = this.findTranslation(
          product.subcategory?.translations,
          acceptLanguage!
        )
        const categoryTranslation = this.findTranslation(
          product.subcategory?.category?.translations,
          acceptLanguage!
        )

        return {
          id: product.id,
          productNumber: product.productNumber,
          price: product.price,
          discountPrice: product.discountPrice,
          quantity: product.quantity,
          isNew: product.isNew,
          isPopular: product.isPopular,
          isArchived: product.isArchived,
          commissionAmount: product.commissionAmount,
          maxDiscountFromCommission: product.maxDiscountFromCommission,
          title: translation?.title || "",
          description: translation?.description || "",
          images: product.images || [],
          promotion: product.promotion,
          // youtubeVideoUrl: product.youtubeVideoUrl,
          hasVideo: product.hasVideo,
          youtubeVideoId: product.youtubeVideoId,
          youtubeEmbedUrl: product.youtubeEmbedUrl,
          youtubeThumbnailUrl: product.youtubeThumbnailUrl,
          subcategory: product.subcategory
            ? {
                id: product.subcategory.id,
                name: subcategoryTranslation?.name || "",
                category: product.subcategory.category
                  ? {
                      id: product.subcategory.category.id,
                      iconUrl: product.subcategory.category.iconUrl,
                      name: categoryTranslation?.name || "",
                    }
                  : null,
              }
            : null,
          productSellers:
            product.productSellers?.map((ps) => ({
              sellerId: ps.seller.id,
              name: ps.seller.user.name,
              phone: ps.seller.user.phone,
            })) || [],
        }
      } else {
        // 3 ta tilda qaytarish - har doim translations qaytarish
        return {
          id: product.id,
          productNumber: product.productNumber,
          price: product.price,
          discountPrice: product.discountPrice,
          quantity: product.quantity,
          isNew: product.isNew,
          isPopular: product.isPopular,
          isArchived: product.isArchived,
          commissionAmount: product.commissionAmount,
          maxDiscountFromCommission: product.maxDiscountFromCommission,
          translations:
            product.translations?.map((t) => ({
              lang: t.lang,
              title: t.title,
              description: t.description,
            })) || [],
          images: product.images || [],
          promotion: product.promotion,
          // youtubeVideoUrl: product.youtubeVideoUrl,
          hasVideo: product.hasVideo,
          youtubeVideoId: product.youtubeVideoId,
          youtubeEmbedUrl: product.youtubeEmbedUrl,
          youtubeThumbnailUrl: product.youtubeThumbnailUrl,
          subcategory: product.subcategory
            ? {
                id: product.subcategory.id,
                translations:
                  product.subcategory.translations?.map((t) => ({
                    lang: t.lang,
                    name: t.name,
                  })) || [],
                category: product.subcategory.category
                  ? {
                      id: product.subcategory.category.id,
                      iconUrl: product.subcategory.category.iconUrl,
                      translations:
                        product.subcategory.category.translations?.map((t) => ({
                          lang: t.lang,
                          name: t.name,
                        })) || [],
                    }
                  : null,
              }
            : null,
          productSellers:
            product.productSellers?.map((ps) => ({
              sellerId: ps.seller.id,
              name: ps.seller.user.name,
              phone: ps.seller.user.phone,
            })) || [],
        }
      }
    })

    const result = {
      success: true,
      data,
      total: isPopular === true ? data.length : total,
      page: pageNum,
      limit: finalLimit,
      lastPage: Math.ceil(
        (isPopular === true ? data.length : total) / finalLimit
      ),
    }

    // Cache the result (RBAC-safe: different cache keys for different roles)
    // Use shorter TTL for list queries (30s) vs detail (60s) since lists change more frequently
    await this.cacheService.set(cacheKey, result, 30)

    return result
  }

  async findOne(id: string, acceptLanguage?: string, referralCode?: string) {
    // Check cache first
    const cacheKey = this.generateDetailCacheKey(
      id,
      acceptLanguage,
      referralCode
    )
    const cached = await this.cacheService.get<any>(cacheKey)
    if (cached) {
      return cached
    }

    // Accept-Language header mavjud va valid bo'lsa bitta tilda qaytarish
    const validLang = isValidLanguage(acceptLanguage)
    const isUUIDvalid = isUUID(id)
    // Avval product ni barcha translation lar bilan olish
    let product: Product | null = null
    if (isUUIDvalid) {
      product = await this.repo
        .createQueryBuilder("product")
        .leftJoinAndSelect("product.translations", "translation")
        .leftJoinAndSelect("product.images", "image")
        .leftJoinAndSelect("product.subcategory", "subcategory")
        .leftJoinAndSelect(
          "subcategory.translations",
          "subcategoryTranslations"
        )
        .leftJoinAndSelect("subcategory.category", "category")
        .leftJoinAndSelect("category.translations", "categoryTranslations")
        .leftJoinAndSelect("product.propertyValues", "ppv")
        .leftJoinAndSelect("ppv.property", "property")
        .leftJoinAndSelect("property.translations", "propertyTranslation")
        .leftJoinAndSelect("ppv.value", "value")
        .leftJoinAndSelect("value.translations", "valueTranslation")
        .where("product.id = :id", { id })
        .getOne()
    } else if (Number.isInteger(Number(id))) {
      product = await this.repo
        .createQueryBuilder("product")
        .leftJoinAndSelect("product.translations", "translation")
        .leftJoinAndSelect("product.images", "image")
        .leftJoinAndSelect("product.subcategory", "subcategory")
        .leftJoinAndSelect(
          "subcategory.translations",
          "subcategoryTranslations"
        )
        .leftJoinAndSelect("subcategory.category", "category")
        .leftJoinAndSelect("category.translations", "categoryTranslations")
        .leftJoinAndSelect("product.propertyValues", "ppv")
        .leftJoinAndSelect("ppv.property", "property")
        .leftJoinAndSelect("property.translations", "propertyTranslation")
        .leftJoinAndSelect("ppv.value", "value")
        .leftJoinAndSelect("value.translations", "valueTranslation")
        .where("product.productNumber = :productNumber", {
          productNumber: Number(id),
        })
        .getOne()
      if (!product) {
        throw new TranslatableException(
          "errors.resource_not_found",
          { resource: "Product" },
          404
        )
      }
    } else {
      throw new TranslatableException("errors.invalid_product_id", {}, 400)
    }
    if (!product) {
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Product" },
        404
      )
    }

    if (validLang) {
      // Bitta tilda qaytarish - kerakli tildagi translation ni topish
      const translation = this.findTranslation(
        product.translations,
        acceptLanguage!
      )

      const result = {
        id: product.id,
        productNumber: product.productNumber,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: product.quantity,
        status: product.status,
        isNew: product.isNew,
        isPopular: product.isPopular,
        isFeatured: product.isFeatured,
        isArchived: product.isArchived,
        commissionAmount: product.commissionAmount,
        maxDiscountFromCommission: product.maxDiscountFromCommission,
        rating: product.rating,
        soldCount: product.soldCount,
        viewCount: product.viewCount,
        promotion: product.promotion,
        youtubeVideoUrl: product.youtubeVideoUrl,
        hasVideo: product.hasVideo,
        youtubeVideoId: product.youtubeVideoId,
        youtubeEmbedUrl: product.youtubeEmbedUrl,
        youtubeThumbnailUrl: product.youtubeThumbnailUrl,
        title: translation?.title || "",
        description: translation?.description || "",
        images: product.images || [],
        subcategory: product.subcategory
          ? {
              id: product.subcategory.id,
              name:
                this.findTranslation(
                  product.subcategory.translations,
                  acceptLanguage!
                )?.name || "",
              category: product.subcategory.category
                ? {
                    id: product.subcategory.category.id,
                    iconUrl: product.subcategory.category.iconUrl,
                    name:
                      this.findTranslation(
                        product.subcategory.category.translations,
                        acceptLanguage!
                      )?.name || "",
                  }
                : null,
            }
          : null,
        propertyValues:
          product.propertyValues?.map((ppv) => ({
            property: {
              id: ppv.property.id,
              name:
                this.findTranslation(ppv.property.translations, acceptLanguage!)
                  ?.name || "",
            },
            value: {
              id: ppv.value.id,
              value:
                this.findTranslation(ppv.value.translations, acceptLanguage!)
                  ?.value || "",
            },
          })) || [],
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      }
      // Cache the result
      await this.cacheService.set(cacheKey, result, this.CACHE_TTL)
      return result
    } else {
      // Barcha tillar bilan qaytarish
      const result = {
        id: product.id,
        productNumber: product.productNumber,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: product.quantity,
        status: product.status,
        isNew: product.isNew,
        isPopular: product.isPopular,
        isFeatured: product.isFeatured,
        isArchived: product.isArchived,
        commissionAmount: product.commissionAmount,
        maxDiscountFromCommission: product.maxDiscountFromCommission,
        rating: product.rating,
        soldCount: product.soldCount,
        viewCount: product.viewCount,
        youtubeVideoUrl: product.youtubeVideoUrl,
        hasVideo: product.hasVideo,
        promotion: product.promotion,
        youtubeVideoId: product.youtubeVideoId,
        youtubeEmbedUrl: product.youtubeEmbedUrl,
        youtubeThumbnailUrl: product.youtubeThumbnailUrl,
        translations:
          product.translations?.map((t) => ({
            lang: t.lang,
            title: t.title,
            description: t.description,
          })) || [],
        images: product.images || [],
        subcategory: product.subcategory
          ? {
              id: product.subcategory.id,
              translations:
                product.subcategory.translations?.map((t) => ({
                  lang: t.lang,
                  name: t.name,
                })) || [],
              category: product.subcategory.category
                ? {
                    id: product.subcategory.category.id,
                    iconUrl: product.subcategory.category.iconUrl,
                    translations:
                      product.subcategory.category.translations?.map((t) => ({
                        lang: t.lang,
                        name: t.name,
                      })) || [],
                  }
                : null,
            }
          : null,
        propertyValues:
          product.propertyValues?.map((ppv) => ({
            property: {
              id: ppv.property.id,
              translations:
                ppv.property.translations?.map((t) => ({
                  lang: t.lang,
                  name: t.name,
                })) || [],
            },
            value: {
              id: ppv.value.id,
              translations:
                ppv.value.translations?.map((t) => ({
                  lang: t.lang,
                  value: t.value,
                })) || [],
            },
          })) || [],
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      }
      // Cache the result
      await this.cacheService.set(cacheKey, result, this.CACHE_TTL)
      return result
    }
  }

  async findOneByReferralCode(referralCode: string, acceptLanguage?: string) {
    const cacheKey = this.generateReferralCacheKey(referralCode, acceptLanguage)
    const cached = await this.cacheService.get<any>(cacheKey)
    if (cached) {
      // Fire-and-forget click logging to avoid blocking the response
      void this.referralLinkRepo
        .increment({ code: referralCode }, "clickCount", 1)
        .catch(() => undefined)
      // Look up referral link to get the ID for click tracking
      void this.referralLinkRepo
        .findOne({ where: { code: referralCode }, select: { id: true } })
        .then((referralLink) => {
          if (referralLink?.id) {
            return this.logReferralLinkClick(referralLink.id)
          }
        })
        .catch(() => undefined)
      return cached
    }

    const referralLink = await this.referralLinkRepo.findOne({
      where: { code: referralCode },
      relations: ["product"],
    })
    if (!referralLink) {
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Referral Link" },
        404
      )
    }

    // Increment clickCount and log click without delaying response
    void this.referralLinkRepo
      .increment({ id: referralLink.id }, "clickCount", 1)
      .catch(() => undefined)
    void this.logReferralLinkClick(referralLink.id).catch(() => undefined)

    const product = await this.findOne(
      referralLink.product.id,
      acceptLanguage,
      referralCode
    )

    // Cache by referral code for quicker repeat lookups
    await this.cacheService.set(cacheKey, product, this.CACHE_TTL)
    return product
  }

  async findOneAdmin(id: string) {
    // Admin uchun - har doim barcha tillar bilan qaytarish
    const product = await this.repo.findOne({
      where: { id },
      relations: [
        "translations",
        "images",
        "subcategory",
        "subcategory.translations",
        "subcategory.category",
        "subcategory.category.translations",
        "propertyValues",
        "propertyValues.property",
        "propertyValues.property.translations",
        "propertyValues.value",
        "propertyValues.value.translations",
        "productSellers",
        "productSellers.seller",
      ],
      cache: false,
    })

    if (!product) {
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Product" },
        404
      )
    }

    // Admin uchun barcha tillar bilan qaytarish
    return {
      id: product.id,
      price: product.price,
      discountPrice: product.discountPrice,
      quantity: product.quantity,
      status: product.status,
      isNew: product.isNew,
      isPopular: product.isPopular,
      isFeatured: product.isFeatured,
      isArchived: product.isArchived,
      commissionAmount: product.commissionAmount,
      maxDiscountFromCommission: product.maxDiscountFromCommission,
      rating: product.rating,
      soldCount: product.soldCount,
      viewCount: product.viewCount,
      youtubeVideoUrl: product.youtubeVideoUrl,
      hasVideo: product.hasVideo,
      youtubeVideoId: product.youtubeVideoId,
      youtubeEmbedUrl: product.youtubeEmbedUrl,
      youtubeThumbnailUrl: product.youtubeThumbnailUrl,
      promotion: product.promotion,
      translations:
        product.translations?.map((t) => ({
          lang: t.lang,
          title: t.title,
          description: t.description,
        })) || [],
      images: product.images || [],
      subcategory: product.subcategory
        ? {
            id: product.subcategory.id,
            translations: product.subcategory.translations
              ? product.subcategory.translations.map((t) => ({
                  lang: t.lang,
                  name: t.name || "",
                }))
              : [],
            category: product.subcategory.category
              ? {
                  id: product.subcategory.category.id,
                  iconUrl: product.subcategory.category.iconUrl || "",
                  translations: product.subcategory.category.translations
                    ? product.subcategory.category.translations.map((t) => ({
                        lang: t.lang,
                        name: t.name || "",
                      }))
                    : [],
                }
              : null,
          }
        : null,
      propertyValues:
        product.propertyValues?.map((ppv) => ({
          property: {
            id: ppv.property.id,
            translations:
              ppv.property.translations?.map((t) => ({
                lang: t.lang,
                name: t.name,
              })) || [],
          },
          value: {
            id: ppv.value.id,
            translations:
              ppv.value.translations?.map((t) => ({
                lang: t.lang,
                value: t.value,
              })) || [],
          },
        })) || [],
      productSellers:
        product.productSellers?.map((ps) => ({
          id: ps.id,
          seller: ps.seller
            ? {
                id: ps.seller.id,
                storeName: ps.seller.storeName,
                balance: ps.seller.balance,
                user: ps.seller.user
                  ? {
                      id: ps.seller.user.id,
                      name: ps.seller.user.name,
                      phone: ps.seller.user.phone,
                    }
                  : null,
              }
            : null,
          createdAt: ps.createdAt,
        })) || [],
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    }
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    acceptLanguage?: string,
    isAdmin: boolean = false
  ) {
    try {
      // 1. Product ni topish
      const product = await this.repo.findOne({
        where: { id },
        relations: [
          "images",
          "translations",
          "propertyValues",
          "propertyValues.property",
          "propertyValues.value",
          "subcategory",
          "subcategory.category",
          "productSellers",
          "productSellers.seller",
        ],
      })

      if (!product) {
        throw new NotFoundException(`Product with ID ${id} not found`)
      }

      // 2. Subcategory tekshirish (agar o'zgartirilsa)
      const subcategoryId = dto.subcategoryId
      if (subcategoryId) {
        const subcategory = await this.subcategoryRepo.findOne({
          where: { id: subcategoryId },
          relations: ["category"],
        })

        if (!subcategory) {
          throw new NotFoundException(
            `Subcategory with ID ${subcategoryId} not found`
          )
        }
        product.subcategory = subcategory
      }

      // 3. Basic fields ni yangilash
      if (dto.price !== undefined) {
        const newPrice = Number(dto.price)
        product.price = newPrice
      }

      if (dto.quantity !== undefined) {
        const newQuantity = Number(dto.quantity)
        product.quantity = newQuantity
      }

      if (dto.discountPrice !== undefined) {
        const newDiscountPrice = dto.discountPrice
          ? Number(dto.discountPrice)
          : null
        product.discountPrice = newDiscountPrice
      }

      if (dto.commissionAmount !== undefined) {
        const newCommissionAmount = Number(dto.commissionAmount)
        product.commissionAmount = newCommissionAmount
      }

      if (dto.maxDiscountFromCommission !== undefined) {
        const newMaxDiscount = Number(dto.maxDiscountFromCommission)
        product.maxDiscountFromCommission = newMaxDiscount
      }

      if (dto.youtubeVideoUrl !== undefined) {
        product.youtubeVideoUrl = dto.youtubeVideoUrl
      }

      if (dto.isNew !== undefined) {
        product.isNew = dto.isNew
      }

      if (dto.isPopular !== undefined) {
        product.isPopular = dto.isPopular
      }

      if (dto.isFeatured !== undefined) {
        product.isFeatured = dto.isFeatured
      }

      if (dto.isArchived !== undefined) {
        product.quantity = dto.isArchived ? 0 : product.quantity
        product.isArchived = dto.isArchived
      }

      // 4. Translations ni yangilash (UPSERT bilan)
      if (dto.translations && dto.translations.length > 0) {
        for (const translation of dto.translations) {
          try {
            // Try to find existing translation for this lang and product
            const existing = await this.dataSource.query(
              `SELECT id FROM product_translation WHERE "productId" = $1 AND lang = $2 LIMIT 1`,
              [id, translation.lang]
            )

            if (existing && existing.length > 0) {
              // Update existing translation
              await this.dataSource.query(
                `UPDATE product_translation
                 SET title = $1, description = $2
                 WHERE "productId" = $3 AND lang = $4`,
                [
                  translation.title,
                  translation.description,
                  id,
                  translation.lang,
                ]
              )
            } else {
              // Insert new translation
              const newId = this.generateUUID()
              await this.dataSource.query(
                `INSERT INTO product_translation (id, lang, title, description, "productId")
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                  newId,
                  translation.lang,
                  translation.title,
                  translation.description,
                  id,
                ]
              )
            }
          } catch (error) {
            throw error
          }
        }

        // 🔥 CRITICAL FIX: Refetch the product entity to get updated translations
        const refreshedProduct = await this.repo.findOne({
          where: { id },
          relations: [
            "images",
            "translations",
            "propertyValues",
            "propertyValues.property",
            "propertyValues.value",
            "subcategory",
            "productSellers",
            "productSellers.seller",
          ],
        })
        if (refreshedProduct) {
          // Update the product object with fresh data
          Object.assign(product, refreshedProduct)
        }
      }

      // 5. Images ni yangilash ([] yuborilsa ham tozalash)
      if (dto.images !== undefined) {
        // Eski rasmlarni olish (storage dan o'chirish uchun)
        const existingImages = await this.productImageRepo.find({
          where: { product: { id } },
        })

        // Eski rasmlarni DB dan o'chirish
        await this.productImageRepo.delete({ product: { id } })

        // Product entity ichidagi keshni tozalash
        product.images = []

        // Yangi rasmlarni qo'shish (agar yuborilgan bo'lsa)
        if (Array.isArray(dto.images) && dto.images.length > 0) {
          // Relation uchun productni olish
          const productForImages = await this.repo.findOne({ where: { id } })
          if (!productForImages) {
            throw new TranslatableException(
              "errors.resource_not_found",
              { resource: "Product for image creation" },
              404
            )
          }

          const images = dto.images.map((img) => {
            const imageEntity = new ProductImage()
            imageEntity.url = img.url || ""
            imageEntity.altText = img.altText || ""
            imageEntity.sortOrder = img.sortOrder || 0
            imageEntity.product = productForImages
            return imageEntity
          })

          const savedImages = await this.productImageRepo.save(images)
          product.images = savedImages
        }

        // Storage (ImageKit) dan o'chirish: endi kerak bo'lmagan rasmlar
        try {
          const newUrls = new Set(
            (dto.images || [])
              .map((i) => i.url)
              .filter((u): u is string => typeof u === "string" && !!u)
          )
          const toDeleteFileNames = existingImages
            .map((img) => img.url)
            .filter((url) => url && !newUrls.has(url))
            .map((url) => {
              try {
                const parsed = new URL(url)
                const last =
                  parsed.pathname.split("/").filter(Boolean).pop() || ""
                return last
              } catch {
                // Agar to'liq URL bo'lmasa, oxirgi segment sifatida stringni qaytaramiz
                return (url || "").split("/").filter(Boolean).pop() || ""
              }
            })
            .filter((name) => !!name)

          if (toDeleteFileNames.length > 0) {
            await this.imageUploadService.deleteMany(toDeleteFileNames)
          }
        } catch (e) {
          // Storage o'chirishdagi xatolik umumiy yangilashni to'xtatmasin
          this.logger.warn("Image storage delete warning", {
            error: (e as any)?.message || String(e),
          })
        }
      }

      if (dto.promotion !== undefined) {
        product.promotion = dto.promotion
      }

      // 6. Property values ni yangilash
      if (dto.propertyValues && dto.propertyValues.length > 0) {
        // Eski property values ni o'chirish
        await this.propductPropRepo.delete({ product: { id } })

        // Faqat valid property values ni filter qilish
        const validPropertyValues = dto.propertyValues.filter(
          (pv) =>
            pv.propertyId &&
            pv.valueId &&
            pv.propertyId !== "undefined" &&
            pv.valueId !== "undefined"
        )

        if (validPropertyValues.length > 0) {
          // Property va value lar mavjudligini tekshirish
          for (const pv of validPropertyValues) {
            try {
              const property = await this.propertyRepo.findOne({
                where: { id: pv.propertyId },
              })
              if (!property) {
                this.logger.warn(
                  `Property with ID ${pv.propertyId} not found, skipping`
                )
                continue
              }

              const value = await this.propertyValueRepo.findOne({
                where: { id: pv.valueId },
              })
              if (!value) {
                this.logger.warn(
                  `Property value with ID ${pv.valueId} not found, skipping`
                )
                continue
              }
            } catch (error) {
              this.logger.warn(`Error validating property value`, {
                error: String(error),
              })
              continue
            }
          }

          const propertyValues = validPropertyValues.map((pv) =>
            this.propductPropRepo.create({
              product: { id },
              property: { id: pv.propertyId },
              value: { id: pv.valueId },
            })
          )

          if (propertyValues.length > 0) {
            await this.propductPropRepo.save(propertyValues)
          }
        }
      }

      // 7. Product sellers ni yangilash
      if (dto.sellerIds !== undefined) {
        // Eski productSellers ni o'chirish
        await this.productSellerRepo.delete({ product: { id } })

        // Yangi productSellers ni yaratish (agar sellerIds yuborilgan bo'lsa)
        if (dto.sellerIds && dto.sellerIds.length > 0) {
          // Seller validation
          const sellers = await this.sellerRepo.find({
            where: dto.sellerIds.map((sellerId) => ({ id: sellerId })),
          })

          const foundSellerIds = sellers.map((seller) => seller.id)
          const missingSellerIds = dto.sellerIds.filter(
            (id) => !foundSellerIds.includes(id)
          )

          if (missingSellerIds.length > 0) {
            throw new TranslatableException(
              "errors.seller.not_found",
              {
                ids: missingSellerIds.join(", "),
              },
              404
            )
          }

          // Yangi productSellers ni yaratish
          const productSellers = sellers.map((seller) =>
            this.productSellerRepo.create({
              product: { id },
              seller: { id: seller.id },
            })
          )

          if (productSellers.length > 0) {
            await this.productSellerRepo.save(productSellers)
          }
        }
        // Agar sellerIds bo'sh array yuborilsa ([]), faqat eski productSellers o'chiriladi
      }

      try {
        // Create update data with the actual updated values
        const updateData: any = {}

        // Only include fields that were actually updated - use DTO values directly
        if (dto.price !== undefined) {
          updateData.price = Number(dto.price)
        }
        if (dto.discountPrice !== undefined)
          updateData.discountPrice = dto.discountPrice
            ? Number(dto.discountPrice)
            : null
        if (dto.quantity !== undefined)
          updateData.quantity = Number(dto.quantity)
        if (dto.isNew !== undefined) updateData.isNew = dto.isNew
        if (dto.isPopular !== undefined) updateData.isPopular = dto.isPopular
        if (dto.isFeatured !== undefined) updateData.isFeatured = dto.isFeatured
        if (dto.isArchived !== undefined) updateData.isArchived = dto.isArchived
        if (dto.commissionAmount !== undefined)
          updateData.commissionAmount = Number(dto.commissionAmount)
        if (dto.maxDiscountFromCommission !== undefined)
          updateData.maxDiscountFromCommission = Number(
            dto.maxDiscountFromCommission
          )
        if (dto.youtubeVideoUrl !== undefined)
          updateData.youtubeVideoUrl = dto.youtubeVideoUrl
        if (dto.promotion !== undefined) updateData.promotion = dto.promotion
        // Always update the timestamp
        updateData.updatedAt = new Date()

        await this.repo.update(product.id, updateData)
        const updated = await this.repo.findOne({ where: { id: product.id } })

        if (!updated) {
          throw new Error("Failed to retrieve updated product")
        }

        // 8. Invalidate cache after updating product
        await this.invalidateProductCache()

        // 9. To'liq ma'lumot bilan qaytarish
        if (isAdmin) {
          return this.findOneAdmin(updated.id)
        } else {
          return this.findOne(updated.id, acceptLanguage)
        }
      } catch (saveError) {
        console.error("Error saving product:", saveError)
        throw new Error(`Failed to save product: ${saveError.message}`)
      }
    } catch (error) {
      this.logger.error("Product update error", { error: String(error) })
      throw error
    }
  }

  async remove(id: string, acceptLanguage?: string) {
    // Load with relations to clean up dependents and storage
    const product = await this.repo.findOne({
      where: { id },
      relations: ["images", "translations", "propertyValues"],
    })
    if (!product) {
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Product" },
        404
      )
    }

    // Prevent deletion if used in orders
    const refCount = await this.orderItemRepo.count({
      where: { product: { id } },
    })
    if (refCount > 0) {
      throw new ConflictException(
        `Cannot delete product: it is referenced by ${refCount} order item(s)`
      )
    }

    // Delete images from ImageKit before removing the entity
    await this.imageDeletionService.deleteImagesForEntity(product, "Product")

    // Delete children explicitly to avoid FK issues when cascades are not set
    await this.dataSource.transaction(async (manager) => {
      await manager
        .getRepository(ProductPropertyValue)
        .delete({ product: { id } })
      await manager.getRepository(ProductImage).delete({ product: { id } })
      await manager
        .getRepository(ProductTranslation)
        .delete({ product: { id } })
      await manager.getRepository(Product).delete({ id })
    })

    // Invalidate cache after deleting product
    await this.invalidateProductCache()

    const selectedLang = getValidLanguage(acceptLanguage)
    return {
      message: LANGUAGE_MESSAGES[selectedLang].productDeleted,
      lang: selectedLang,
    }
  }

  async createSimple(dto: CreateProductSimpleDto, acceptLanguage?: string) {
    try {
      // 1. Default qiymatlar
      const productData: DeepPartial<Product> = {
        price: Number(dto.price || 0),
        quantity: Number(dto.quantity || 0),
        commissionAmount: Number(dto.commissionAmount || 0),
        maxDiscountFromCommission: Number(dto.maxDiscountFromCommission || 0),
        youtubeVideoUrl: dto.youtubeVideoUrl,
        discountPrice: dto.discountPrice ? Number(dto.discountPrice) : null,
        isNew: dto.isNew || false,
        isPopular: dto.isPopular || false,
        isFeatured: dto.isFeatured || false,
        isArchived: dto.isArchived || false,
      }

      // 2. Subcategory qo'shish
      if (dto.subcategoryId) {
        productData.subcategory = { id: dto.subcategoryId }
      }

      // 3. Product yaratish
      const product: Product = this.repo.create(productData)
      const savedProduct: Product = await this.repo.save(product)

      // 4. Translations yaratish
      if (dto.translations && dto.translations.length > 0) {
        // Berilgan tarjimalarni yaratish
        for (const translation of dto.translations) {
          if (translation.lang && translation.title) {
            const productTranslation = this.productTranslationRepo.create({
              lang: translation.lang,
              title: translation.title,
              description: translation.description || "",
              product: savedProduct,
            })
            await this.productTranslationRepo.save(productTranslation)
          }
        }
      } else {
        // Default tarjimalar yaratish
        const defaultTranslations = [
          {
            lang: "uz",
            title: "Yangi mahsulot",
            description: "Mahsulot tavsifi",
          },
          {
            lang: "ru",
            title: "Новый продукт",
            description: "Описание продукта",
          },
          {
            lang: "en",
            title: "New product",
            description: "Product description",
          },
        ]

        for (const translation of defaultTranslations) {
          const productTranslation = this.productTranslationRepo.create({
            lang: translation.lang,
            title: translation.title,
            description: translation.description,
            product: savedProduct,
          })
          await this.productTranslationRepo.save(productTranslation)
        }
      }

      // 5. Invalidate cache after creating product
      await this.invalidateProductCache()

      // 6. Yaratilgan productni qaytarish
      const selectedLang = getValidLanguage(acceptLanguage)
      return {
        message: LANGUAGE_MESSAGES[selectedLang].productCreated,
        data: await this.findOne(savedProduct.id, acceptLanguage),
      }
    } catch (error) {
      this.logger.error("Product creation error", { error: String(error) })
      throw error
    }
  }
}
