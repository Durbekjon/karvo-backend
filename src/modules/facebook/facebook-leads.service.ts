import { Injectable, Logger, BadRequestException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { FacebookLead, LeadStatus } from "./entities/facebook-lead.entity"
import { ReferralLink } from "src/modules/referral-link/entities/referral-link.entity"
import { Seller } from "@modules/seller/entities/seller.entity"

@Injectable()
export class FacebookLeadsService {
  private readonly logger = new Logger(FacebookLeadsService.name)

  constructor(
    @InjectRepository(FacebookLead)
    private leadRepo: Repository<FacebookLead>,
    @InjectRepository(ReferralLink)
    private referralLinkRepo: Repository<ReferralLink>,
    @InjectRepository(Seller)
    private sellerRepo: Repository<Seller>
  ) {}

  /**
   * Export leads to CSV format
   */
  async exportLeadsToCSV(sellerId: string): Promise<string> {
    const leads = await this.leadRepo.find({
      where: { seller: { id: sellerId } },
      relations: ["referralLink"],
      order: { createdAt: "DESC" },
    })

    // CSV headers
    const headers = [
      "ID",
      "Facebook Lead ID",
      "Name",
      "Phone",
      "Email",
      "Status",
      "Referral Link",
      "Notes",
      "Created At",
    ]

    // CSV rows
    const rows = leads.map((lead) => [
      lead.id,
      lead.facebookLeadId,
      lead.name,
      lead.phone,
      lead.email || "",
      lead.status,
      lead.referralLink?.title || "",
      lead.notes || "",
      lead.createdAt.toISOString(),
    ])

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n")

    return csvContent
  }

  /**
   * Import leads from CSV format
   */
  async importLeadsFromCSV(
    csvContent: string,
    referralLinkId: string,
    sellerId: string
  ): Promise<{ imported: number; errors: string[] }> {
    const referralLink = await this.referralLinkRepo.findOne({
      where: { id: referralLinkId, seller: { id: sellerId } },
      relations: ["seller"],
    })

    if (!referralLink) {
      throw new BadRequestException(
        "Referral link not found or not owned by seller"
      )
    }

    const lines = csvContent.split("\n").filter((line) => line.trim())
    const headers = this.parseCSVLine(lines[0])
    const dataLines = lines.slice(1)

    let imported = 0
    const errors: string[] = []

    for (let i = 0; i < dataLines.length; i++) {
      try {
        const values = this.parseCSVLine(dataLines[i])
        const leadData = this.mapCSVToLead(headers, values)

        if (!leadData.name || !leadData.phone) {
          errors.push(`Line ${i + 2}: Name and phone are required`)
          continue
        }

        // Check if lead already exists
        const existingLead = await this.leadRepo.findOne({
          where: {
            phone: leadData.phone,
            referralLink: { id: referralLinkId },
          },
        })

        if (existingLead) {
          errors.push(
            `Line ${i + 2}: Lead with phone ${leadData.phone} already exists`
          )
          continue
        }

        // Create new lead
        const lead = this.leadRepo.create({
          facebookLeadId: `imported_${Date.now()}_${i}`,
          name: leadData.name,
          phone: leadData.phone,
          email: leadData.email,
          status: LeadStatus.NEW,
          referralLink,
          seller: referralLink.seller,
          notes: leadData.notes,
        })

        await this.leadRepo.save(lead)
        imported++
      } catch (error) {
        errors.push(`Line ${i + 2}: ${error.message}`)
      }
    }

    this.logger.log(`Imported ${imported} leads with ${errors.length} errors`)
    return { imported, errors }
  }

  /**
   * Parse CSV line handling quoted fields
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = []
    let current = ""
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]

      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        result.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }

    result.push(current.trim())
    return result
  }

  /**
   * Map CSV data to lead object
   */
  private mapCSVToLead(headers: string[], values: string[]): any {
    const leadData: any = {}

    headers.forEach((header, index) => {
      const value = values[index]?.replace(/^"|"$/g, "") || ""

      switch (header.toLowerCase()) {
        case "name":
        case "full_name":
          leadData.name = value
          break
        case "phone":
        case "phone_number":
          leadData.phone = value
          break
        case "email":
          leadData.email = value
          break
        case "notes":
          leadData.notes = value
          break
      }
    })

    return leadData
  }

  /**
   * Get leads statistics for seller
   */
  async getLeadsStats(sellerId: string): Promise<any> {
    const leads = await this.leadRepo.find({
      where: { seller: { id: sellerId } },
    })

    const stats = {
      total: leads.length,
      new: leads.filter((l) => l.status === LeadStatus.NEW).length,
      contacted: leads.filter((l) => l.status === LeadStatus.CONTACTED).length,
      qualified: leads.filter((l) => l.status === LeadStatus.QUALIFIED).length,
      converted: leads.filter((l) => l.status === LeadStatus.CONVERTED).length,
      lost: leads.filter((l) => l.status === LeadStatus.LOST).length,
    }

    return stats
  }

  /**
   * Get leads for specific referral link
   */
  async getLeadsByReferralLink(
    referralLinkId: string,
    sellerId: string
  ): Promise<FacebookLead[]> {
    return this.leadRepo.find({
      where: {
        referralLink: { id: referralLinkId },
        seller: { id: sellerId },
      },
      relations: ["referralLink", "seller"],
      order: { createdAt: "DESC" },
    })
  }
}
