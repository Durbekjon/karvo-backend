import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from "@nestjs/common"
import { FacebookService } from "./facebook.service"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { User } from "src/common/decorators/user.decorator"
import {
  ApiBearerAuth,
  ApiResponse,
  ApiTags,
  ApiOperation,
  ApiExcludeController,
  ApiBody,
} from "@nestjs/swagger"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { CreateCampaignDto } from "./dto/create-campaign.dto"
import { SetAdAccountDto } from "./dto/set-ad-account.dto"

@ApiExcludeController()
@Controller("facebook")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.SELLER, Role.ADMIN)
@ApiBearerAuth("access-token")
export class FacebookController {
  constructor(private readonly facebookService: FacebookService) {}

  @Get("api-key")
  @ApiOperation({
    summary: "Get Facebook API key",
    description: "Get or generate Facebook API key for current seller",
  })
  @ApiResponse({
    status: 200,
    description: "Facebook API key",
    schema: {
      type: "object",
      properties: {
        apiKey: { type: "string", example: "fb_a1b2c3d4e5f6..." },
      },
    },
  })
  async getApiKey(@User() user: { userId: string; role: Role }) {
    const apiKey = await this.facebookService.initializeSellerFacebookApi(
      user.userId
    )
    return { apiKey }
  }

  @Post("ad-account")
  @ApiOperation({
    summary: "Set Facebook Ad Account ID",
    description: "Configure Facebook Ad Account ID for seller",
  })
  @ApiBody({ type: SetAdAccountDto })
  @ApiResponse({
    status: 200,
    description: "Ad Account ID set successfully",
  })
  async setAdAccount(
    @Body() dto: SetAdAccountDto,
    @User() user: { userId: string; role: Role }
  ) {
    await this.facebookService.setAdAccountId(user.userId, dto.adAccountId)
    return { message: "Ad Account ID set successfully" }
  }

  @Post("campaign")
  @ApiOperation({
    summary: "Create Facebook campaign",
    description: "Create a new Facebook advertising campaign for referral link",
  })
  @ApiBody({ type: CreateCampaignDto })
  @ApiResponse({
    status: 201,
    description: "Campaign created successfully",
    schema: {
      type: "object",
      properties: {
        campaignId: { type: "string" },
        status: { type: "string" },
        referralLinkId: { type: "string" },
      },
    },
  })
  async createCampaign(
    @Body() dto: CreateCampaignDto,
    @User() user: { userId: string; role: Role }
  ) {
    return this.facebookService.createCampaign(
      user.userId,
      dto.referralLinkId,
      {
        name: dto.name,
        objective: dto.objective,
        budget: dto.budget,
        targetUrl: dto.targetUrl,
      }
    )
  }

  @Get("campaign/:campaignId/insights")
  @ApiOperation({
    summary: "Get campaign insights",
    description: "Get performance data for Facebook campaign",
  })
  @ApiResponse({
    status: 200,
    description: "Campaign insights data",
  })
  async getCampaignInsights(
    @Param("campaignId") campaignId: string,
    @User() user: { userId: string; role: Role }
  ) {
    return this.facebookService.getCampaignInsights(user.userId, campaignId)
  }

  @Post("campaign/:campaignId/status")
  @ApiOperation({
    summary: "Update campaign status",
    description: "Start or pause Facebook campaign",
  })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["ACTIVE", "PAUSED"],
          example: "ACTIVE",
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: "Campaign status updated successfully",
  })
  async updateCampaignStatus(
    @Param("campaignId") campaignId: string,
    @Body("status") status: "ACTIVE" | "PAUSED",
    @User() user: { userId: string; role: Role }
  ) {
    return this.facebookService.updateCampaignStatus(
      user.userId,
      campaignId,
      status
    )
  }
}
