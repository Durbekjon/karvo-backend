import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  Res,
  BadRequestException,
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import { FacebookWebhookService } from "./facebook-webhook.service"
import { FacebookLeadsService } from "./facebook-leads.service"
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
  ApiBody,
  ApiConsumes,
  ApiExcludeController,
} from "@nestjs/swagger"
import { UpdateLeadStatusDto } from "./dto/update-lead-status.dto"
import { LeadStatus } from "./entities/facebook-lead.entity"
import { Response } from "express"

@ApiExcludeController()
@Controller("facebook/leads")
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.SELLER, Role.ADMIN)
@ApiBearerAuth("access-token")
export class FacebookLeadsController {
  constructor(
    private readonly webhookService: FacebookWebhookService,
    private readonly leadsService: FacebookLeadsService
  ) {}

  @Get()
  @ApiOperation({
    summary: "Get all leads for seller",
    description: "Get all Facebook leads for current seller",
  })
  @ApiResponse({
    status: 200,
    description: "List of leads",
  })
  async getLeads(@User() user: { userId: string; role: Role }) {
    const leads = await this.webhookService.getLeadsForSeller(user.userId)
    return { leads }
  }

  @Get("stats")
  @ApiOperation({
    summary: "Get leads statistics",
    description: "Get leads statistics for current seller",
  })
  @ApiResponse({
    status: 200,
    description: "Leads statistics",
  })
  async getLeadsStats(@User() user: { userId: string; role: Role }) {
    const stats = await this.leadsService.getLeadsStats(user.userId)
    return { stats }
  }

  @Get("referral/:referralLinkId")
  @ApiOperation({
    summary: "Get leads for specific referral link",
    description: "Get all leads for a specific referral link",
  })
  @ApiResponse({
    status: 200,
    description: "List of leads for referral link",
  })
  async getLeadsByReferralLink(
    @Param("referralLinkId") referralLinkId: string,
    @User() user: { userId: string; role: Role }
  ) {
    const leads = await this.leadsService.getLeadsByReferralLink(
      referralLinkId,
      user.userId
    )
    return { leads }
  }

  @Patch(":leadId/status")
  @ApiOperation({
    summary: "Update lead status",
    description: "Update the status of a Facebook lead",
  })
  @ApiBody({ type: UpdateLeadStatusDto })
  @ApiResponse({
    status: 200,
    description: "Lead status updated successfully",
  })
  async updateLeadStatus(
    @Param("leadId") leadId: string,
    @Body() dto: UpdateLeadStatusDto
  ) {
    const lead = await this.webhookService.updateLeadStatus(
      leadId,
      dto.status,
      dto.notes
    )
    return { lead }
  }

  @Get("export/csv")
  @ApiOperation({
    summary: "Export leads to CSV",
    description: "Export all leads for seller to CSV format",
  })
  @ApiResponse({
    status: 200,
    description: "CSV file with leads data",
  })
  async exportLeadsToCSV(
    @User() user: { userId: string; role: Role },
    @Res() res: Response
  ) {
    const csvData = await this.leadsService.exportLeadsToCSV(user.userId)

    res.setHeader("Content-Type", "text/csv")
    res.setHeader("Content-Disposition", "attachment; filename=leads.csv")
    res.send(csvData)
  }

  @Post("import/csv")
  @ApiOperation({
    summary: "Import leads from CSV",
    description: "Import leads from CSV file for specific referral link",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
        referralLinkId: {
          type: "string",
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor("file"))
  async importLeadsFromCSV(
    @UploadedFile() file: any,
    @Body("referralLinkId") referralLinkId: string,
    @User() user: { userId: string; role: Role }
  ) {
    if (!file) {
      throw new BadRequestException("CSV file is required")
    }

    const result = await this.leadsService.importLeadsFromCSV(
      file.buffer.toString(),
      referralLinkId,
      user.userId
    )

    return result
  }
}
