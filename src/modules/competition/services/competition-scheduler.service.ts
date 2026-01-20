import { Injectable, Logger } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { CompetitionService } from "../competition.service"

@Injectable()
export class CompetitionSchedulerService {
  private readonly logger = new Logger(CompetitionSchedulerService.name)

  constructor(private readonly competitionService: CompetitionService) {}

  /**
   * Update competition statuses every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async updateCompetitionStatuses() {
    try {
      this.logger.log("Starting competition status update...")
      await this.competitionService.updateCompetitionStatus()
      this.logger.log("Competition status update completed")
    } catch (error) {
      this.logger.error("Failed to update competition statuses:", error)
    }
  }
}
