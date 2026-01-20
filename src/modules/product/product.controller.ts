import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  Headers,
  UseGuards,
} from "@nestjs/common"
import { ProductService } from "./product.service"
import { CreateProductDto } from "./dto/create-product.dto"
import { UpdateProductDto } from "./dto/update-product.dto"

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiHeader,
} from "@nestjs/swagger"
import { Product } from "./entities/product.entity"
import { UUIDParamPipe } from "src/common/pipes/uuid-param.pipe"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationDtoFactory } from "src/common/dto/pagination-factory.dto"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { OptionalAuthGuard } from "../auth/guards/optional-jwt-auth.guard"
import { OptionalUser } from "@/common/decorators/optional-user.decorator"
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard"
import { Roles } from "@/common/decorators/roles.decorator"
import { Role } from "@/types/Role"

@ApiTags("Products (Mahsulotlar)")
@Controller("product")
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // ===== PUBLIC ENDPOINTS =====
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get()
  @ApiOperation({ summary: "Get all products (Public)" })
  @ApiResponse({
    status: 200,
    description: "Returns a list of products",
    type: PaginationDtoFactory(Product),
  })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  @ApiQuery({ name: "categoryId", required: false, type: String })
  @ApiQuery({
    name: "categoryIds",
    required: false,
    type: String,
    description:
      "Comma-separated list of category IDs (e.g. id1,id2,id3). If provided, overrides categoryId",
  })
  @ApiQuery({ name: "subcategoryId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "isNew", required: false, type: Boolean })
  @ApiQuery({ name: "isPopular", required: false, type: Boolean })
  @ApiQuery({
    name: "minPrice",
    required: false,
    type: Number,
    description: "Minimum price to filter products",
  })
  @ApiQuery({
    name: "maxPrice",
    required: false,
    type: Number,
    description: "Maximum price to filter products",
  })
  @ApiQuery({
    name: "inStock",
    required: false,
    type: Boolean,
    description:
      "If true, return only products where quantity > 0. If false or not provided, return all products",
  })
  @ApiQuery({
    name: "isArchived",
    required: false,
    type: Boolean,
    description:
      "Filter products by archived status. If true, returns only archived products. If false, returns only non-archived products. If not provided, returns all products.",
  })
  @ApiHeader({
    name: "Accept-Language",
    required: false,
    schema: {
      type: "string",
      enum: ["uz", "ru", "en"],
      default: "uz",
    },
  })
  @UseGuards(OptionalAuthGuard)
  findAll(
    @Headers("Accept-Language") acceptLanguage: string = "uz",
    @Query("search") search?: string,
    @Query("categoryId") categoryId?: string,
    @Query("categoryIds") categoryIdsRaw?: string,
    @Query("subcategoryId") subcategoryId?: string,
    @Query("isNew") isNew?: string,
    @Query("isPopular") isPopular?: string,
    @Query("minPrice") minPrice?: string,
    @Query("maxPrice") maxPrice?: string,
    @Query("inStock") inStock?: string,
    @Query("isArchived") isArchived?: string,
    @OptionalUser() user?: { userId: string },
    @Query("page") page?: string | number,
    @Query("limit") limit?: string | number
  ) {
    let categoryIds: string[] | undefined = undefined
    if (typeof categoryIdsRaw === "string" && categoryIdsRaw.trim().length) {
      const ids = categoryIdsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      const uuidRegex =
        /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/
      const valid = ids.filter((id) => uuidRegex.test(id))
      if (valid.length) categoryIds = valid
    }

    // Convert page and limit to numbers with validation
    const pageNum = page ? Math.max(1, parseInt(String(page), 10) || 1) : 1
    const limitNum = limit
      ? Math.max(1, Math.min(100, parseInt(String(limit), 10) || 10))
      : 10

    const query: any = {
      categoryId: categoryIds ? undefined : categoryId,
      categoryIds,
      subcategoryId,
      search,
      page: pageNum,
      limit: limitNum,
    }
    if (typeof isNew === "string") query.isNew = isNew === "true"
    if (typeof isPopular === "string") query.isPopular = isPopular === "true"
    if (typeof minPrice === "string") query.minPrice = Number(minPrice)
    if (typeof maxPrice === "string") query.maxPrice = Number(maxPrice)
    if (typeof inStock === "string") query.inStock = inStock === "true"
    if (typeof isArchived === "string") query.isArchived = isArchived === "true"

    return this.productService.findAll(acceptLanguage, query,user)
  }

  @Get("oqim/:referralCode")
  @ApiOperation({ summary: "Get single product (Public)" })
  findOneByReferralCode(
    @Param("referralCode") referralCode: string,
    @Headers("Accept-Language") acceptLanguage: string = "uz"
  ) {
    return this.productService.findOneByReferralCode(
      referralCode,
      acceptLanguage
    )
  }

  @Get(":id")
  @ApiOperation({ summary: "Get single product (Public)" })
  @ApiResponse({
    status: 200,
    description: "Single product with language-specific translations",
    type: Product,
  })
  @ApiHeader({
    name: "Accept-Language",
    required: false,
    schema: {
      type: "string",
      enum: ["uz", "ru", "en"],
      default: "uz",
    },
  })
  @ApiQuery({ name: "referralCode", required: false, type: String })
  findOne(
    @Param("id") id: string,
    @Query("referralCode") referralCode?: string,
    @Headers("Accept-Language") acceptLanguage: string = "uz"
  ) {
    return this.productService.findOne(id, acceptLanguage, referralCode)
  }

  // ===== ADMIN ENDPOINTS =====
  @Post("admin")
  @ApiOperation({
    summary: "Create a new product (Admin)",
    description: "Admin endpoint to create products with full validation",
  })
  @ApiBody({
    type: CreateProductDto,
    examples: {
      basic: {
        summary: "Basic product",
        value: {
          price: 1000,
          quantity: 10,
          subcategoryId: "uuid-here",
          translations: [
            {
              lang: "uz",
              title: "Mahsulot nomi",
              description: "Mahsulot tavsifi",
            },
          ],
          images: [
            {
              url: "https://ik.imagekit.io/z6k3ktb71/product-image.jpg",
              altText: "Product image",
              sortOrder: 0,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: "Product created successfully",
    type: Product,
  })
  @ApiHeader({
    name: "Accept-Language",
    required: false,
    schema: {
      type: "string",
      enum: ["uz", "ru", "en"],
      default: "uz",
    },
  })
  createAdmin(
    @Body() createProductDto: CreateProductDto,
    @Headers("Accept-Language") acceptLanguage: string = "uz"
  ) {
    return this.productService.create(createProductDto, acceptLanguage)
  }

  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get("admin/all")
  @ApiOperation({
    summary: "Get all products (Admin)",
    description: "Admin endpoint with all translations",
  })
  @ApiResponse({
    status: 200,
    description: "List of all products with all translations",
    type: PaginationDtoFactory(Product),
  })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "categoryId", required: false, type: String })
  @ApiQuery({ name: "subcategoryId", required: false, type: String })
  @UseGuards(JwtAuthGuard)
  @Roles(Role.ADMIN)
  findAllAdmin(
    @Query("page") page: number = 1,
    @Query("limit") limit: number = 10,
    @Query("search") search?: string,
    @Query("categoryId") categoryId?: string,
    @Query("subcategoryId") subcategoryId?: string,
    @OptionalUser() user?: { userId: string }
  ) {
    const query: any = { page, limit, search, categoryId, subcategoryId }
    return this.productService.findAll(undefined, query) // undefined = all languages
  }

  @Get("admin/:id")
  @ApiOperation({
    summary: "Get single product (Admin)",
    description: "Admin endpoint with all translations",
  })
  @ApiResponse({
    status: 200,
    description: "Single product with all translations",
    type: Product,
  })
  findOneAdmin(@Param("id") id: string) {
    return this.productService.findOneAdmin(id)
  }

  @Patch("admin/:id")
  @ApiOperation({
    summary: "Update product (Admin)",
    description: "Admin endpoint to update products",
  })
  @ApiBody({
    type: UpdateProductDto,
    examples: {
      updateImages: {
        summary: "Update with images",
        value: {
          price: 1500,
          images: [
            {
              url: "https://ik.imagekit.io/z6k3ktb71/updated-image.jpg",
              altText: "Updated image",
              sortOrder: 0,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: "Product updated successfully",
    type: Product,
  })
  updateAdmin(
    @Param("id") id: string,
    @Body() updateProductDto: UpdateProductDto,
    @Headers("Accept-Language") acceptLanguage: string = "uz"
  ) {
    return this.productService.update(
      id,
      updateProductDto,
      acceptLanguage,
      true
    )
  }

  @Delete("admin/:id")
  @ApiOperation({
    summary: "Delete product (Admin)",
    description: "Admin endpoint to delete products",
  })
  @ApiResponse({
    status: 200,
    description: "Product deleted successfully",
  })
  removeAdmin(@Param("id", UUIDParamPipe) id: string) {
    return this.productService.remove(id)
  }
}
