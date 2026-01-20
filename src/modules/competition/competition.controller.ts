import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,  
  Query,
  UseGuards,
} from "@nestjs/common"
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger"
import { CompetitionService } from "./competition.service"
import { CreateCompetitionDto } from "./dto/create-competition.dto"
import { UpdateCompetitionDto } from "./dto/update-competition.dto"
import { CompetitionParticipantsQueryDto } from "./dto/competition-participants-query.dto"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"

@ApiTags("Competitions")
@Controller("competitions")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
export class CompetitionController {
  constructor(private readonly competitionService: CompetitionService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Create a new competition" })
  @ApiResponse({ status: 201, description: "Competition created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async create(@Body() createCompetitionDto: CreateCompetitionDto) {
    return this.competitionService.create(createCompetitionDto)
  }

  @Get()
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @ApiOperation({ summary: "Get all competitions with pagination" })
  @ApiResponse({ status: 200, description: "Competitions retrieved successfully" })
  async findAll(
    @Query("page") page?: number,
    @Query("limit") limit?: number
  ) {
    return this.competitionService.findAll(page || 1, limit || 10)
  }

  @Get(":id")
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @ApiOperation({ summary: "Get competition by ID" })
  @ApiResponse({ status: 200, description: "Competition retrieved successfully" })
  @ApiResponse({ status: 404, description: "Competition not found" })
  async findOne(@Param("id") id: string) {
    return this.competitionService.findOne(id)
  }

  @Patch(":id")
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: "Update competition" })
  @ApiResponse({ status: 200, description: "Competition updated successfully" })
  @ApiResponse({ status: 404, description: "Competition not found" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async update(
    @Param("id") id: string,
    @Body() updateCompetitionDto: UpdateCompetitionDto
  ) {
    return this.competitionService.update(id, updateCompetitionDto)
  }

  @Get(":id/participants")
  @Roles(Role.ADMIN, Role.OPERATOR, Role.SELLER)
  @ApiOperation({ summary: "Get competition participants with pagination" })
  @ApiResponse({ status: 200, description: "Participants retrieved successfully" })
  @ApiResponse({ status: 404, description: "Competition not found" })
  async getParticipants(
    @Param("id") id: string,
    @Query() query: CompetitionParticipantsQueryDto
  ) {
    return this.competitionService.getParticipants(id, query)
  }
}
