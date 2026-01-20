import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
} from "@nestjs/common"
import { SubcategoryService } from "./subcategory.service"
import { CreateSubcategoryDto } from "./dto/create-subcategory.dto"
import { UpdateSubcategoryDto } from "./dto/update-subcategory.dto"
import {
  SubcategoryListResponseDto,
  SubcategorySingleLangListResponseDto,
} from "./dto/subcategory-response.dto"
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from "@nestjs/swagger"
import { Lang } from "src/types/Lang"

@ApiTags("Subcategories (Subkategoriyalar)")
@Controller("subcategory")
export class SubcategoryController {
  constructor(private readonly subcategoryService: SubcategoryService) {}

  @Post()
  @ApiOperation({
    summary: "Subkategoriya yaratish",
    description: "Yangi subkategoriya yaratish (3 tilda: uz, ru, en)",
  })
  @ApiResponse({
    status: 201,
    description: "Subkategoriya muvaffaqiyatli yaratildi",
  })
  create(@Body() createSubcategoryDto: CreateSubcategoryDto) {
    return this.subcategoryService.create(createSubcategoryDto)
  }

  @Get()
  @ApiOperation({
    summary: "Subkategoriyalar ro'yxati",
    description:
      "Barcha subkategoriyalar ro'yxati yoki kategoriya bo'yicha filter (3 tilda ma'lumot bilan)",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiQuery({
    name: "category_id",
    required: false,
    description:
      "Kategoriya ID - agar berilsa faqat o'sha kategoriyaga tegishli subkategoriyalar qaytaradi",
    example: "",
  })
  @ApiResponse({
    status: 200,
    description:
      "Subkategoriyalar ro'yxati (3 tilda format - lang parametri berilmagan)",
    type: SubcategoryListResponseDto,
  })
  @ApiResponse({
    status: 200,
    description:
      "Subkategoriyalar ro'yxati (bitta tilda format - lang parametri berilgan)",
    type: SubcategorySingleLangListResponseDto,
  })
  findAll(
    @Query("lang") lang?: string,
    @Query("category_id") categoryId?: string
  ) {
    return this.subcategoryService.findAll(lang, categoryId)
  }
  @Get("/admin")
  @ApiOperation({
    summary: "Subkategoriyalar ro'yxati",
    description:
      "Barcha subkategoriyalar ro'yxati yoki kategoriya bo'yicha filter (3 tilda ma'lumot bilan)",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiQuery({
    name: "category_id",
    required: false,
    description:
      "Kategoriya ID - agar berilsa faqat o'sha kategoriyaga tegishli subkategoriyalar qaytaradi",
    example: "",
  })
  @ApiResponse({
    status: 200,
    description:
      "Subkategoriyalar ro'yxati (3 tilda format - lang parametri berilmagan)",
    type: SubcategoryListResponseDto,
  })
  @ApiResponse({
    status: 200,
    description:
      "Subkategoriyalar ro'yxati (bitta tilda format - lang parametri berilgan)",
    type: SubcategorySingleLangListResponseDto,
  })
  findAllForAdmin(
    @Query("lang") lang: string = "uz",
    @Query("category_id") categoryId?: string
  ) {
    return this.subcategoryService.findAllWithProps(Lang[lang])
  }

  @Get(":id")
  @ApiOperation({
    summary: "Subkategoriya olish",
    description: "ID bo'yicha subkategoriya olish (3 tilda ma'lumot bilan)",
  })
  @ApiParam({
    name: "id",
    description: "Subkategoriya ID",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiResponse({
    status: 200,
    description: "Subkategoriya ma'lumotlari",
  })
  @ApiResponse({
    status: 404,
    description: "Subkategoriya topilmadi",
  })
  findOne(@Param("id") id: string, @Query("lang") lang?: string) {
    return this.subcategoryService.findOne(id, lang)
  }
  @Patch(":id")
  @ApiOperation({
    summary: "Subkategoriya yangilash",
    description: "Subkategoriya ma'lumotlarini yangilash",
  })
  @ApiParam({
    name: "id",
    description: "Subkategoriya ID",
  })
  @ApiResponse({
    status: 200,
    description: "Subkategoriya yangilandi",
  })
  @ApiResponse({
    status: 404,
    description: "Subkategoriya topilmadi",
  })
  update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() updateSubcategoryDto: UpdateSubcategoryDto
  ) {
    return this.subcategoryService.update(id, updateSubcategoryDto)
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Subkategoriya o'chirish",
    description: "Subkategoriyani o'chirish",
  })
  @ApiParam({
    name: "id",
    description: "Subkategoriya ID",
  })
  @ApiResponse({
    status: 200,
    description: "Subkategoriya o'chirildi",
  })
  @ApiResponse({
    status: 404,
    description: "Subkategoriya topilmadi",
  })
  remove(@Param("id") id: string) {
    return this.subcategoryService.remove(id)
  }
}
