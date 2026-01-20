// @common/decorators/performance-monitor.decorator.ts
import { SetMetadata } from "@nestjs/common"

export const PERFORMANCE_MONITOR_KEY = "performance_monitor"

/**
 * Decorator to mark endpoints for detailed performance monitoring
 * This helps track response times and identify bottlenecks
 */
export const PerformanceMonitor = (endpointName?: string) =>
  SetMetadata(PERFORMANCE_MONITOR_KEY, endpointName || "unknown")
