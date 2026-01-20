import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  UseInterceptors,
} from "@nestjs/common"
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from "@nestjs/swagger"
import { NewsService } from "./news.service"
import { CreateNewsDto } from "./dto/create-news.dto"
import { UpdateNewsDto } from "./dto/update-news.dto"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { PaginationDto } from "src/common/dto/pagination.dto"
import { NewsResponseDto } from "./dto/news-response.dto"

@ApiTags("News (Yangiliklar)")
@Controller("news")
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  @ApiOperation({
    summary: "Yangilik yaratish",
    description: "Yangi yangilik yaratish (3 tilda: uz, ru, en)",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Yangilik muvaffaqiyatli yaratildi",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Noto'g'ri ma'lumotlar",
  })
  async create(@Body() createNewsDto: CreateNewsDto) {
    return this.newsService.create(createNewsDto)
  }

  @Get()
  @UseInterceptors(PaginationInterceptor)
  @Paginated(NewsResponseDto)
  @ApiOperation({
    summary: "Yangiliklar ro'yxati",
    description:
      "Barcha yangiliklar ro'yxati (3 tilda ma'lumot bilan) - paginatsiya bilan",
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
    description: "Sahifa raqami (1 dan boshlanadi)",
    example: 1,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Har bir sahifadagi elementlar soni",
    example: 10,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Yangiliklar ro'yxati (paginatsiya bilan)",
    type: [NewsResponseDto],
  })
  async findAll(
    @Query("lang") lang?: string,
    @Query() paginationDto?: PaginationDto
  ) {
    return this.newsService.findAll(lang, paginationDto)
  }

  @Get(":id")
  @ApiOperation({
    summary: "Yangilik olish",
    description: "ID bo'yicha yangilik olish (3 tilda ma'lumot bilan)",
  })
  @ApiParam({
    name: "id",
    description: "Yangilik ID",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Yangilik ma'lumotlari",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Yangilik topilmadi",
  })
  async findOne(@Param("id") id: string, @Query("lang") lang?: string) {
    return this.newsService.findOne(id, lang)
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Yangilik yangilash",
    description: "Yangilik ma'lumotlarini yangilash",
  })
  @ApiParam({
    name: "id",
    description: "Yangilik ID",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Yangilandi",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Topilmadi",
  })
  async update(@Param("id") id: string, @Body() updateNewsDto: UpdateNewsDto) {
    return this.newsService.update(id, updateNewsDto)
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Yangilik o'chirish",
    description: "Yangiliklarni o'chirish",
  })
  @ApiParam({
    name: "id",
    description: "Yangilik ID",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "O'chirildi",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "Topilmadi",
  })
  async remove(@Param("id") id: string) {
    return this.newsService.remove(id)
  }
}
