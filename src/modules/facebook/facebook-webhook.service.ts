import { Injectable, Logger } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { FacebookLead, LeadStatus } from "./entities/facebook-lead.entity"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { ConfigService } from "@nestjs/config"
import * as bizSdk from "facebook-nodejs-business-sdk"

const { FacebookAdsApi, Lead } = bizSdk

@Injectable()
export class FacebookWebhookService {
  private readonly logger = new Logger(FacebookWebhookService.name)

  constructor(
    @InjectRepository(FacebookLead)
    private leadRepo: Repository<FacebookLead>,
    @InjectRepository(ReferralLink)
    private referralLinkRepo: Repository<ReferralLink>,
    @InjectRepository(Seller)
    private sellerRepo: Repository<Seller>,
    private configService: ConfigService
  ) {
    // Initialize Facebook API only if credentials are provided
    const appId = this.configService.get<string>("FACEBOOK_APP_ID")
    const appSecret = this.configService.get<string>("FACEBOOK_APP_SECRET")

    this.logger.log("🔧 Initializing Facebook Webhook Service...")
    this.logger.log(
      `  - App ID: ${appId ? `${appId.substring(0, 8)}...` : "not set"}`
    )
    this.logger.log(`  - App Secret: ${appSecret ? "configured" : "not set"}`)

    if (appId && appSecret && appId !== "your_facebook_app_id") {
      try {
        ;(FacebookAdsApi as any).init("dummy_token", appSecret, appId)
        this.logger.log("✅ Facebook API initialized successfully")
      } catch (error) {
        this.logger.warn(
          "⚠️ Facebook API initialization failed:",
          error.message
        )
      }
    } else {
      this.logger.warn("⚠️ Facebook API credentials not configured")
    }
  }

  /**
   * Process Facebook leadgen webhook
   */
  async processLeadgenWebhook(webhookData: any): Promise<void> {
    this.logger.log("🎯 Processing leadgen webhook:")
    this.logger.log(JSON.stringify(webhookData, null, 2))

    const { leadgen_id, form_id, ad_id, adgroup_id, campaign_id, page_id } =
      webhookData

    if (!leadgen_id) {
      this.logger.warn("⚠️ No leadgen_id in webhook data")
      return
    }

    this.logger.log(`📋 Lead details:`)
    this.logger.log(`  - Lead ID: ${leadgen_id}`)
    this.logger.log(`  - Form ID: ${form_id}`)
    this.logger.log(`  - Ad ID: ${ad_id}`)
    this.logger.log(`  - Campaign ID: ${campaign_id}`)
    this.logger.log(`  - Page ID: ${page_id}`)

    try {
      // Get lead data from Facebook API
      this.logger.log("📡 Fetching lead data from Facebook API...")
      const leadData = await this.fetchLeadFromFacebook(leadgen_id)

      if (!leadData) {
        this.logger.error(`❌ Failed to fetch lead data for ${leadgen_id}`)
        return
      }

      // Find referral link by campaign or ad data
      this.logger.log("🔍 Finding referral link...")
      const referralLink = await this.findReferralLinkByCampaign(
        campaign_id,
        ad_id
      )

      if (!referralLink) {
        this.logger.warn(
          `⚠️ No referral link found for campaign ${campaign_id}, using fallback`
        )
        // Continue processing even without referral link
      }

      // Save lead to database
      this.logger.log("💾 Saving lead to database...")
      await this.saveLead(leadData, referralLink)

      this.logger.log(`✅ Successfully processed lead ${leadgen_id}`)
    } catch (error) {
      this.logger.error(`❌ Error processing leadgen webhook: ${error.message}`)
      this.logger.error("Stack trace:", error.stack)
    }
  }

  /**
   * Fetch lead data from Facebook API
   */
  private async fetchLeadFromFacebook(leadgenId: string): Promise<any> {
    try {
      this.logger.log(`📡 Fetching lead ${leadgenId} from Facebook API...`)

      const lead = new Lead(leadgenId)
      const leadData = await lead.get([
        "id",
        "created_time",
        "field_data",
        "is_organic",
        "ad_id",
        "form_id",
        "campaign_id",
        "adset_id",
      ])

      this.logger.log(`✅ Fetched lead data:`)
      this.logger.log(JSON.stringify(leadData, null, 2))
      return leadData
    } catch (error) {
      this.logger.error(
        `❌ Failed to fetch lead from Facebook: ${error.message}`
      )
      this.logger.error("Error details:", error)

      // Return mock data for testing if API fails
      if (process.env.NODE_ENV === "development") {
        this.logger.warn("🧪 Using mock lead data for development")
        return {
          id: leadgenId,
          created_time: new Date().toISOString(),
          field_data: [
            { name: "full_name", values: ["Test User"] },
            { name: "phone_number", values: ["+998901234567"] },
            { name: "email", values: ["test@example.com"] },
          ],
          is_organic: false,
        }
      }

      return null
    }
  }

  /**
   * Find referral link by campaign or ad ID
   */
  private async findReferralLinkByCampaign(
    campaignId: string,
    adId: string
  ): Promise<ReferralLink | null> {
    // For now, we'll use a simple approach - you can enhance this logic
    // to store campaign/ad IDs in referral links or use a mapping table

    // Get the first available referral link as fallback
    const referralLink = await this.referralLinkRepo.findOne({
      relations: ["seller"],
      order: { createdAt: "DESC" },
    })

    return referralLink
  }

  /**
   * Save lead to database
   */
  private async saveLead(
    leadData: any,
    referralLink: ReferralLink | null
  ): Promise<FacebookLead> {
    // Extract lead information
    const name =
      this.extractFieldValue(leadData.field_data, "full_name") || "Unknown"
    const phone =
      this.extractFieldValue(leadData.field_data, "phone_number") || ""
    const email = this.extractFieldValue(leadData.field_data, "email") || null

    this.logger.log(`👤 Extracted lead info:`)
    this.logger.log(`  - Name: ${name}`)
    this.logger.log(`  - Phone: ${phone}`)
    this.logger.log(`  - Email: ${email}`)

    // Check if lead already exists
    const existingLead = await this.leadRepo.findOne({
      where: { facebookLeadId: leadData.id },
    })

    if (existingLead) {
      this.logger.log(`ℹ️ Lead ${leadData.id} already exists, skipping`)
      return existingLead
    }

    // Create new lead
    const leadCreateData: any = {
      facebookLeadId: leadData.id,
      name,
      phone,
      email: email || undefined,
      additionalData: leadData.field_data,
      status: LeadStatus.NEW,
    }

    // Add referral link and seller if available
    if (referralLink) {
      leadCreateData.referralLink = referralLink
      leadCreateData.seller = referralLink.seller
      this.logger.log(`🔗 Associated with referral link: ${referralLink.id}`)
    } else {
      this.logger.log(`⚠️ No referral link associated`)
    }

    const lead = this.leadRepo.create(leadCreateData)
    const savedLead = await this.leadRepo.save(lead)

    // savedLead is the saved entity, not an array
    const finalLead = Array.isArray(savedLead) ? savedLead[0] : savedLead
    this.logger.log(`✅ Saved new lead: ${finalLead.id}`)
    return finalLead
  }

  /**
   * Extract field value from Facebook lead data
   */
  private extractFieldValue(
    fieldData: any[],
    fieldName: string
  ): string | null {
    if (!Array.isArray(fieldData)) return null

    const field = fieldData.find((f) => f.name === fieldName)
    return field?.values?.[0] || null
  }

  /**
   * Get all leads for seller
   */
  async getLeadsForSeller(sellerId: string): Promise<FacebookLead[]> {
    return this.leadRepo.find({
      where: { seller: { id: sellerId } },
      relations: ["referralLink", "seller"],
      order: { createdAt: "DESC" },
    })
  }

  /**
   * Update lead status
   */
  async updateLeadStatus(
    leadId: string,
    status: LeadStatus,
    notes?: string
  ): Promise<FacebookLead> {
    const lead = await this.leadRepo.findOne({ where: { id: leadId } })

    if (!lead) {
      throw new Error("Lead not found")
    }

    lead.status = status
    if (notes) {
      lead.notes = notes
    }

    return this.leadRepo.save(lead)
  }
}
