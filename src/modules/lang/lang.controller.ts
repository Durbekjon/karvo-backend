import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UseGuards,
} from "@nestjs/common"
import { LangService } from "./lang.service"
import { CreateLangDto } from "./dto/create-lang.dto"
import { UpdateLangDto } from "./dto/update-lang.dto"
import { Paginated } from "src/common/decorators/paginator.decorator"
import { PaginationInterceptor } from "src/interceptors/pagination/pagination.interceptor"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { Role } from "src/types/Role"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { ApiBearerAuth, ApiExcludeController } from "@nestjs/swagger"

// @ApiExcludeController()
@Controller("lang")
// @UseGuards(JwtAuthGuard, RoleGuard)
// @Roles(Role.ADMIN)
@ApiBearerAuth("access-token")
export class LangController {
  constructor(private readonly langService: LangService) {}

  @Post()
  create(@Body() createLangDto: CreateLangDto) {
    return this.langService.create(createLangDto)
  }
  @UseInterceptors(PaginationInterceptor)
  @Paginated()
  @Get()
  async findAll() {
    const data = await this.langService.findAll()

    return data
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.langService.findOne(id)
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() updateLangDto: UpdateLangDto) {
    return this.langService.update(id, updateLangDto)
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.langService.remove(id)
  }
}
