import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Logger,
  BadRequestException,
  HttpStatus,
  Res,
} from "@nestjs/common"
import { Response } from "express"
import { FacebookWebhookService } from "./facebook-webhook.service"
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiExcludeController,
} from "@nestjs/swagger"
import { ConfigService } from "@nestjs/config"

@ApiExcludeController()
@Controller("facebook/webhook")
export class FacebookWebhookController {
  private readonly logger = new Logger(FacebookWebhookController.name)

  constructor(
    private readonly webhookService: FacebookWebhookService,
    private readonly configService: ConfigService
  ) {}

  @Get()
  @ApiOperation({
    summary: "Facebook webhook verification",
    description: "Verify Facebook webhook subscription",
  })
  @ApiResponse({
    status: 200,
    description: "Webhook verified successfully",
  })
  verifyWebhook(
    @Query("hub.mode") mode: string,
    @Query("hub.challenge") challenge: string,
    @Query("hub.verify_token") verifyToken: string,
    @Res() res: Response
  ) {
    this.logger.log(`🔍 Webhook verification attempt:`)
    this.logger.log(`  - Mode: ${mode}`)
    this.logger.log(`  - Challenge: ${challenge}`)
    this.logger.log(`  - Received Token: ${verifyToken}`)

    const expectedToken = this.configService.get<string>(
      "FACEBOOK_WEBHOOK_VERIFY_TOKEN"
    )
    this.logger.log(`  - Expected Token: ${expectedToken}`)

    if (mode === "subscribe" && verifyToken === expectedToken) {
      this.logger.log("✅ Webhook verified successfully!")
      return res.status(HttpStatus.OK).send(challenge)
    } else {
      this.logger.error("❌ Webhook verification failed!")
      this.logger.error(`  - Mode check: ${mode === "subscribe"}`)
      this.logger.error(`  - Token check: ${verifyToken === expectedToken}`)
      return res.status(HttpStatus.FORBIDDEN).send("Verification failed")
    }
  }

  @Post()
  @ApiOperation({
    summary: "Facebook webhook receiver",
    description: "Receive Facebook lead ads webhooks",
  })
  @ApiResponse({
    status: 200,
    description: "Webhook processed successfully",
  })
  async receiveWebhook(@Body() body: any, @Res() res: Response) {
    this.logger.log("📨 Received Facebook webhook:")
    this.logger.log(JSON.stringify(body, null, 2))

    try {
      // Validate webhook structure
      if (!body.object) {
        this.logger.warn("⚠️ Invalid webhook: missing 'object' field")
        return res
          .status(HttpStatus.BAD_REQUEST)
          .json({ error: "Invalid webhook structure" })
      }

      // Process page webhooks (lead ads)
      if (body.object === "page") {
        this.logger.log("📄 Processing page webhook...")

        if (!body.entry || !Array.isArray(body.entry)) {
          this.logger.warn(
            "⚠️ Invalid webhook: missing or invalid 'entry' field"
          )
          return res
            .status(HttpStatus.BAD_REQUEST)
            .json({ error: "Invalid entry structure" })
        }

        for (const entry of body.entry) {
          this.logger.log(`📝 Processing entry: ${entry.id}`)

          // Process changes (lead generation events)
          if (entry.changes && Array.isArray(entry.changes)) {
            for (const change of entry.changes) {
              this.logger.log(`🔄 Processing change: ${change.field}`)

              if (change.field === "leadgen") {
                this.logger.log("🎯 Processing leadgen webhook...")
                await this.webhookService.processLeadgenWebhook(change.value)
              } else {
                this.logger.log(`ℹ️ Ignoring change field: ${change.field}`)
              }
            }
          }

          // Process messaging events (if needed in future)
          if (entry.messaging && Array.isArray(entry.messaging)) {
            this.logger.log("💬 Messaging events detected (not processed yet)")
          }
        }
      } else {
        this.logger.log(`ℹ️ Ignoring webhook object type: ${body.object}`)
      }

      this.logger.log("✅ Webhook processed successfully")
      return res.status(HttpStatus.OK).json({ status: "ok" })
    } catch (error) {
      this.logger.error("❌ Error processing webhook:", error.message)
      this.logger.error("Stack trace:", error.stack)
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: "Webhook processing failed",
        message: error.message,
      })
    }
  }

  /**
   * Test webhook endpoint - for development/testing
   */
  @Post("test")
  @ApiOperation({
    summary: "Test webhook processing",
    description: "Test webhook processing with mock data",
  })
  async testWebhook(@Body() testData?: any) {
    this.logger.log("🧪 Testing webhook with mock data...")

    const mockWebhookData = testData || {
      object: "page",
      entry: [
        {
          id: "test_page_id",
          time: Date.now(),
          changes: [
            {
              field: "leadgen",
              value: {
                leadgen_id: "test_lead_" + Date.now(),
                form_id: "test_form_123",
                ad_id: "test_ad_456",
                adgroup_id: "test_adset_789",
                campaign_id: "test_campaign_101",
                page_id: "test_page_id",
              },
            },
          ],
        },
      ],
    }

    try {
      // Process the mock webhook
      if (mockWebhookData.object === "page") {
        for (const entry of mockWebhookData.entry) {
          if (entry.changes) {
            for (const change of entry.changes) {
              if (change.field === "leadgen") {
                await this.webhookService.processLeadgenWebhook(change.value)
              }
            }
          }
        }
      }

      return {
        status: "success",
        message: "Test webhook processed successfully",
        data: mockWebhookData,
      }
    } catch (error) {
      this.logger.error("❌ Test webhook failed:", error.message)
      throw new BadRequestException(`Test webhook failed: ${error.message}`)
    }
  }
}
