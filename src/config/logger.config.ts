import { WinstonModule } from "nest-winston"
import * as winston from "winston"
import * as DailyRotateFile from "winston-daily-rotate-file"

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(
    ({ timestamp, level, message, stack, context, ...meta }) => {
      const logObject: any = {
        timestamp,
        level,
        context,
        message,
        ...meta,
      }

      if (stack) {
        logObject.stack = stack
      }

      return JSON.stringify(logObject)
    }
  )
)

const createDailyRotateTransport = (filename: string, level: string) =>
  new DailyRotateFile({
    filename: `logs/${filename}-%DATE%.log`,
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "14d",
    level,
    format: logFormat,
  })

export const createLogger = (isDevelopment: boolean) => {
  const transports: winston.transport[] = [
    // Console transport for development
    ...(isDevelopment
      ? [
          new winston.transports.Console({
            format: winston.format.combine(
              winston.format.colorize(),
              winston.format.simple(),
              winston.format.printf(
                ({ timestamp, level, message, context }) => {
                  return `${timestamp} [${context}] ${level}: ${message}`
                }
              )
            ),
          }),
        ]
      : []),

    // File transports
    createDailyRotateTransport("application", "info"),
    createDailyRotateTransport("error", "error"),
  ]

  return WinstonModule.createLogger({
    level: isDevelopment ? "debug" : "info",
    format: logFormat,
    transports,
    exceptionHandlers: [createDailyRotateTransport("exceptions", "error")],
    rejectionHandlers: [createDailyRotateTransport("rejections", "error")],
  })
}
