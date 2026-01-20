import { Injectable, Logger, OnModuleInit } from "@nestjs/common"
import { OrderRequestMigrationService } from "./order-request-migration.service"

@Injectable()
export class OrderRequestInitService implements OnModuleInit {
  private readonly logger = new Logger(OrderRequestInitService.name)

  constructor(
    private readonly migrationService: OrderRequestMigrationService
  ) {}

  async onModuleInit() {
    this.logger.log("Initializing OrderRequest module...")

    try {
      // Get migration stats before running
      const stats = await this.migrationService.getMigrationStats()
      this.logger.log(`Migration stats: ${JSON.stringify(stats, null, 2)}`)

      // Run the migration
      await this.migrationService.migrateExistingOrders()

      // Get final stats
      const finalStats = await this.migrationService.getMigrationStats()
      this.logger.log(`Final stats: ${JSON.stringify(finalStats, null, 2)}`)

    } catch (error) {
      this.logger.error("Failed to initialize OrderRequest module:", error)
      // Don't throw the error to prevent app startup failure
      // The migration can be run manually if needed
    }
  }
}
