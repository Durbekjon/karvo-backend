import { Injectable, LoggerService as NestLoggerService } from "@nestjs/common"
import { CorrelationContext } from "@common/logger/correlation.context"

type LogLevel = "debug" | "log" | "warn" | "error"

@Injectable()
export class LoggerService implements NestLoggerService {
  private write(level: LogLevel, message: any, meta?: Record<string, any>) {
    const correlationId = CorrelationContext.getCorrelationId()
    const payload = {
      level,
      message,
      correlationId,
      timestamp: new Date().toISOString(),
      ...(meta || {}),
    }
    // Use stdout/stderr for structured JSON logs
    const line = JSON.stringify(payload)
    if (level === "error") process.stderr.write(line + "\n")
    else process.stdout.write(line + "\n")
  }

  log(message: any, ...optionalParams: any[]) {
    this.write("log", message, optionalParams?.[0])
  }
  debug(message: any, ...optionalParams: any[]) {
    this.write("debug", message, optionalParams?.[0])
  }
  warn(message: any, ...optionalParams: any[]) {
    this.write("warn", message, optionalParams?.[0])
  }
  error(message: any, ...optionalParams: any[]) {
    const meta = optionalParams?.[0] || {}
    this.write("error", message, meta)
  }
}


