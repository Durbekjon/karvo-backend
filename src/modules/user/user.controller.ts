import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from "@nestjs/common"
import {
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
} from "@nestjs/swagger"
import { UserService } from "./user.service"
import { CreateUserDto } from "./dto/create-user.dto"
import { UpdateUserDto } from "./dto/update-user.dto"
import { UserResponseDto } from "./dto/user-responce.dto"
import { Role } from "@/types/Role"
import { RoleGuard } from "@/guards/role.guard"
import { Roles } from "@/common/decorators/roles.decorator"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { User as UserDecorator } from "@/common/decorators/user.decorator"
import { UpdateProfileDto } from "./dto/update-profile.dto"
import { ApiKeyResponseDto } from "./dto/api-key-response.dto"
import { ChangePasswordDto } from "./dto/change-password.dto"
import { BlockDto } from "./dto/block.dto"

@ApiTags("User")
@Controller("user")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  async updateMe(
    @UserDecorator() user: { userId: string; role: Role },
    @Body() dto: UpdateProfileDto
  ) {
    const updated = await this.userService.updateProfile(user.userId, dto)
    return this.userService.transformUserForResponse(updated)
  }

  @Patch("me/password")
  @UseGuards(JwtAuthGuard)
  @ApiBody({
    type: ChangePasswordDto,
    examples: {
      sample: {
        value: {
          currentPassword: "old_password_123",
          newPassword: "new_password_123",
        },
      },
    },
  })
  @ApiOkResponse({
    description: "Unified success/fail response",
    schema: {
      oneOf: [
        {
          example: {
            ok: true,
            message: "Parol muvaffaqiyatli yangilandi",
            data: {
              accessToken: "eyJhbGciOi...",
              user: {
                id: "uuid",
                phone: "+998901234567",
                name: "John",
                role: "CLIENT",
                status: "auth",
                isActive: true,
                createdAt: "2025-09-21T10:00:00.000Z",
                updatedAt: "2025-09-21T10:00:00.000Z",
              },
            },
          },
        },
        {
          example: {
            ok: false,
            message: "current_password_incorrect",
          },
        },
        {
          example: {
            ok: false,
            message: "password_change_blocked",
            retryAfterSeconds: 120,
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 429,
    description: "Too many attempts. Temporarily blocked.",
  })
  async changeMyPassword(
    @UserDecorator() user: { userId: string; role: Role },
    @Body() dto: ChangePasswordDto
  ) {
    return await this.userService.changePassword(user.userId, dto)
  }

  @Get("me/api-key")
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, type: ApiKeyResponseDto })
  @ApiResponse({ status: 404, description: "User not found" })
  @ApiResponse({ status: 400, description: "No API key found for this user" })
  async getMyApiKey(
    @UserDecorator() user: { userId: string; role: Role }
  ): Promise<ApiKeyResponseDto> {
    return await this.userService.getUserApiKey(user.userId)
  }

  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() createUserDto: CreateUserDto) {
    const result = await this.userService.create(createUserDto)
    if (!result) throw new Error("User creation failed")
    const userWithRelations = await this.userService.findOne(result.id)
    return await this.userService.transformUserForResponse(userWithRelations)
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiQuery({
    name: "role",
    required: false,
    enum: ["admin", "seller", "operator", "client"],
  })
  @ApiQuery({ name: "status", required: false, enum: ["guest", "auth"] })
  @ApiQuery({ name: "isActive", required: false, type: "boolean" })
  @ApiQuery({ name: "search", required: false, type: "string" })
  @ApiQuery({ name: "sortBy", required: false, type: "string" })
  @ApiQuery({ name: "order", required: false, enum: ["ASC", "DESC"] })
  @ApiQuery({ name: "page", required: false, type: "number" })
  @ApiQuery({ name: "limit", required: false, type: "number" })
  @ApiResponse({ status: 200, type: [UserResponseDto] })
  @Roles(Role.ADMIN)
  async findAll(@Query() query: any) {
    const result = await this.userService.findAll(query)
    if (result.data && Array.isArray(result.data)) {
      result.data = await Promise.all(
        result.data.map((user) =>
          this.userService.transformUserForResponse(user)
        )
      )
    }
    return result
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/block")
  @Roles(Role.ADMIN)
  async blockOrUnblockUser(@Param("id") id: string, @Body() body: BlockDto) {
    return await this.userService.blockOrUnblock(id, body.isActive)
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  @Roles(Role.ADMIN)
  async findOne(@Param("id") id: string) {
    const user = await this.userService.findOne(id)
    return await this.userService.transformUserForResponse(user)
  }

  @UseGuards(JwtAuthGuard)
  @Roles(Role.ADMIN)
  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateUserDto) {
    const user = await this.userService.update(id, dto)
    return await this.userService.transformUserForResponse(user)
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  @Roles(Role.ADMIN)
  remove(@Param("id") id: string) {
    return this.userService.remove(id)
  }

  @ApiOperation({ description: "Delete account" })
  @UseGuards(JwtAuthGuard)
  @Delete()
  delete(@UserDecorator() user: { userId: string; role: Role }) {
    return this.userService.remove(user.userId)
  }
}
