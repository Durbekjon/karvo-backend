import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Query,
} from "@nestjs/common"

import { CreateCategoryDto } from "./dto/create-category.dto"
import { UpdateCategoryDto } from "./dto/update-category.dto"
import {
  CategoryListResponseDto,
  CategorySingleLangListResponseDto,
  CategoryResponseDto,
} from "./dto/category-response.dto"
import {
  ApiBadRequestResponse,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { Category } from "@modules/category/entities/category.entity"
import { CategoryService } from "./category.service"

@ApiTags("Categories (Kategoriyalar)")
@Controller("category")
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiOperation({
    summary: "Kategoriya yaratish",
    description: "Yangi kategoriya yaratish (3 tilda: uz, ru, en)",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Kategoriya muvaffaqiyatli yaratildi",
    type: Category,
  })
  @ApiBadRequestResponse({ description: "Noto'g'ri ma'lumotlar" })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto)
  }

  @Get()
  @ApiOperation({
    summary: "Kategoriyalar ro'yxati",
    description: "Barcha kategoriyalar ro'yxati (3 tilda ma'lumot bilan)",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiQuery({
    name: "page",
    required: false,
    description: "Sahifa raqami",
    example: 1,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Sahifadagi elementlar soni",
    example: 10,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      "Kategoriyalar ro'yxati (3 tilda format - lang parametri berilmagan)",
    type: CategoryListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      "Kategoriyalar ro'yxati (bitta tilda format - lang parametri berilgan)",
    type: CategorySingleLangListResponseDto,
  })
  findAll(
    @Query("lang") lang?: string,
    @Query("page") page = 1,
    @Query("limit") limit = 10,
    @Query("isMobile") isMobile = false
  ) {
    if (isMobile) return this.categoryService.findForMobile(lang, +page, +limit)
    return this.categoryService.findAll(lang, +page, +limit)
  }

  @Get(":id")
  @ApiOperation({
    summary: "Kategoriya olish",
    description: "ID bo'yicha kategoriya olish (3 tilda ma'lumot bilan)",
  })
  @ApiParam({
    name: "id",
    description: "Kategoriya ID",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Kategoriya ma'lumotlari",
    type: Category,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Kategoriya topilmadi",
  })
  findOne(@Param("id") id: string, @Query("lang") lang?: string) {
    return this.categoryService.findOne(id, lang)
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Kategoriya yangilash",
    description: "Kategoriya ma'lumotlarini yangilash",
  })
  @ApiParam({
    name: "id",
    description: "Kategoriya ID",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Kategoriya yangilandi",
    type: Category,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Kategoriya topilmadi",
  })
  update(
    @Param("id") id: string,
    @Body() updateCategoryDto: UpdateCategoryDto
  ) {
    return this.categoryService.update(id, updateCategoryDto)
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Kategoriya o'chirish",
    description: "Kategoriyani o'chirish",
  })
  @ApiParam({
    name: "id",
    description: "Kategoriya ID",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Kategoriya o'chirildi",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Kategoriya topilmadi",
  })
  remove(@Param("id") id: string) {
    return this.categoryService.remove(id)
  }
}
