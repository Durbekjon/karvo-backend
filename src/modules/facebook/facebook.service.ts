import { Injectable, Logger, BadRequestException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"
import * as bizSdk from "facebook-nodejs-business-sdk"
import { randomBytes } from "crypto"

const { FacebookAdsApi, AdAccount, Campaign } = bizSdk

@Injectable()
export class FacebookService {
  private readonly logger = new Logger(FacebookService.name)

  constructor(
    private configService: ConfigService,
    @InjectRepository(Seller)
    private sellerRepo: Repository<Seller>
  ) {
    // Initialize Facebook API only if credentials are provided
    const appId =
      this.configService.get<string>("FACEBOOK_APP_ID") || "1742356513152567"
    const appSecret =
      this.configService.get<string>("FACEBOOK_APP_SECRET") ||
      "c7a2fc8397fe52ca046b634659feaaad"

    if (appId && appSecret && appId) {
      try {
        ;(FacebookAdsApi as any).init("dummy_token", appSecret, appId)
      } catch (error) {
        this.logger.warn("Facebook API initialization failed:", error.message)
      }
    } else {
      this.logger.warn("Facebook API credentials not configured")
    }
  }

  /**
   * Generate unique API key for seller
   */
  generateApiKey(): string {
    return `api_${randomBytes(16).toString("hex")}`
  }

  /**
   * Initialize Facebook API key for seller
   */
  async initializeSellerFacebookApi(sellerId: string): Promise<string> {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller) {
      throw new BadRequestException("Seller not found")
    }

    // Generate API key if not exists
    if (!seller.apiKey) {
      seller.apiKey = this.generateApiKey()
      await this.sellerRepo.save(seller)
      this.logger.log(`Generated API key for seller ${sellerId}`)
    }

    return seller.apiKey
  }

  /**
   * Get seller's API key
   */
  async getSellerApiKey(sellerId: string): Promise<string | null> {
    const seller = await this.sellerRepo.findOne({
      where: { id: sellerId },
      select: ["apiKey"],
    })
    return seller?.apiKey || null
  }

  /**
   * Set Facebook Ad Account ID for seller
   */
  async setAdAccountId(sellerId: string, adAccountId: string): Promise<void> {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller) {
      throw new BadRequestException("Seller not found")
    }

    seller.facebookAdAccountId = adAccountId
    await this.sellerRepo.save(seller)
    this.logger.log(`Set Facebook Ad Account ID for seller ${sellerId}`)
  }

  /**
   * Create Facebook campaign for referral link
   */
  async createCampaign(
    sellerId: string,
    referralLinkId: string,
    campaignData: {
      name: string
      objective: string
      budget: number
      targetUrl: string
    }
  ): Promise<any> {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller?.facebookAdAccountId) {
      throw new BadRequestException(
        "Facebook Ad Account not configured for seller"
      )
    }

    try {
      const adAccount = new AdAccount(seller.facebookAdAccountId)

      // Create campaign
      const campaign = await adAccount.createCampaign([], {
        name: campaignData.name,
        objective: campaignData.objective,
        status: "PAUSED", // Start paused for review
        special_ad_categories: [],
      })

      // Create ad set
      const adSet = await adAccount.createAdSet([], {
        name: `${campaignData.name} - AdSet`,
        campaign_id: campaign.id,
        billing_event: "IMPRESSIONS",
        optimization_goal: "LINK_CLICKS",
        bid_amount: Math.floor(campaignData.budget / 1000), // Convert to cents
        daily_budget: campaignData.budget,
        targeting: {
          geo_locations: {
            countries: ["UZ"], // Uzbekistan
          },
          age_min: 18,
          age_max: 65,
        },
        status: "PAUSED",
      })

      // Create ad creative
      const pageId = this.configService.get<string>("FACEBOOK_PAGE_ID")
      if (!pageId || pageId === "your_facebook_page_id") {
        throw new BadRequestException("Facebook Page ID not configured")
      }

      const creative = await adAccount.createAdCreative([], {
        name: `${campaignData.name} - Creative`,
        object_story_spec: {
          page_id: pageId,
          link_data: {
            link: campaignData.targetUrl,
            message: "Yangi mahsulotlarni ko'ring!",
            name: campaignData.name,
            description: "Eng yaxshi narxlarda sifatli mahsulotlar",
          },
        },
      })

      // Create ad
      const ad = await adAccount.createAd([], {
        name: `${campaignData.name} - Ad`,
        adset_id: adSet.id,
        creative: { creative_id: creative.id },
        status: "PAUSED",
      })

      this.logger.log(
        `Created complete Facebook campaign structure for seller ${sellerId}`
      )
      return {
        campaignId: campaign.id,
        adSetId: adSet.id,
        creativeId: creative.id,
        adId: ad.id,
        status: "created",
        referralLinkId,
      }
    } catch (error) {
      this.logger.error(`Failed to create Facebook campaign: ${error.message}`)
      throw new BadRequestException(
        `Failed to create campaign: ${error.message}`
      )
    }
  }

  /**
   * Start/pause campaign
   */
  async updateCampaignStatus(
    sellerId: string,
    campaignId: string,
    status: "ACTIVE" | "PAUSED"
  ): Promise<any> {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller?.facebookAdAccountId) {
      throw new BadRequestException("Facebook Ad Account not configured")
    }

    try {
      const campaign = new Campaign(campaignId)
      await campaign.update([], { status })

      this.logger.log(`Updated campaign ${campaignId} status to ${status}`)
      return { campaignId, status }
    } catch (error) {
      this.logger.error(`Failed to update campaign status: ${error.message}`)
      throw new BadRequestException(
        `Failed to update campaign: ${error.message}`
      )
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignInsights(
    sellerId: string,
    campaignId: string
  ): Promise<any> {
    const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
    if (!seller?.facebookAdAccountId) {
      throw new BadRequestException("Facebook Ad Account not configured")
    }

    try {
      const campaign = new Campaign(campaignId)
      const insights = await campaign.getInsights([
        "impressions",
        "clicks",
        "spend",
        "cpm",
        "cpc",
        "ctr",
      ])

      return insights
    } catch (error) {
      this.logger.error(`Failed to get campaign insights: ${error.message}`)
      throw new BadRequestException(`Failed to get insights: ${error.message}`)
    }
  }

  /**
   * Validate Facebook access token
   */
  async validateAccessToken(accessToken: string): Promise<boolean> {
    try {
      ;(FacebookAdsApi as any).init(accessToken)
      // Try to make a simple API call to validate token
      const adAccount = new AdAccount("act_123") // dummy account for validation
      await adAccount.read(["name"])
      return true
    } catch (error) {
      this.logger.warn(`Invalid Facebook access token: ${error.message}`)
      return false
    }
  }
}
