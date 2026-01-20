// src/banner/banner.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ValidationPipe,
  ParseUUIDPipe,
} from "@nestjs/common"
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiParam,
  ApiQuery,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiBody,
} from "@nestjs/swagger"
import { BannerService } from "./banner.service"
import { CreateBannerDto } from "./dto/create-banner.dto"
import { UpdateBannerDto } from "./dto/update-banner.dto"
import { BannerQueryDto } from "./dto/banner-query.dto"
import {
  BannerListResponseDto,
  BannerResponseDto,
} from "./dto/banner-response.dto"

@ApiTags("Banner (Bannerlar)")
@Controller("banner")
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @Post()
  @ApiOperation({ summary: "Banner yaratish" })
  @ApiBody({ type: CreateBannerDto })
  @ApiCreatedResponse({ description: "Yaratildi", type: BannerResponseDto })
  @ApiBadRequestResponse({ description: "Noto'g'ri ma'lumotlar" })
  async create(
    @Body(new ValidationPipe({ transform: true })) dto: CreateBannerDto
  ) {
    return this.bannerService.create(dto)
  }

  @Get()
  @ApiOperation({ summary: "Bannerlar ro'yxati" })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
  @ApiQuery({ name: "isActive", required: false, type: Boolean, example: true })
  @ApiOkResponse({ type: BannerListResponseDto })
  async findAll(
    @Query(new ValidationPipe({ transform: true })) query: BannerQueryDto
  ) {
    return this.bannerService.findAll(query)
  }

  @Get(":id")
  @ApiOperation({ summary: "Bitta banner" })
  @ApiParam({ name: "id", description: "Banner ID", type: "string" })
  @ApiOkResponse({ type: BannerResponseDto })
  @ApiNotFoundResponse({ description: "Topilmadi" })
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.bannerService.findOne(id)
  }

  @Patch(":id")
  @ApiOperation({ summary: "Banner yangilash" })
  @ApiParam({ name: "id", description: "Banner ID", type: "string" })
  @ApiBody({ type: UpdateBannerDto })
  @ApiOkResponse({ description: "Yangilandi", type: BannerResponseDto })
  @ApiNotFoundResponse({ description: "Topilmadi" })
  @ApiBadRequestResponse({ description: "Noto'g'ri ma'lumotlar" })
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ValidationPipe({ transform: true })) dto: UpdateBannerDto
  ) {
    return this.bannerService.update(id, dto)
  }

  @Delete(":id")
  @ApiOperation({ summary: "Banner o'chirish" })
  @ApiParam({ name: "id", description: "Banner ID", type: "string" })
  @ApiOkResponse({ description: "O'chirildi" })
  @ApiNotFoundResponse({ description: "Topilmadi" })
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.bannerService.remove(id)
    return { message: "Banner muvaffaqiyatli o'chirildi" }
  }
}
