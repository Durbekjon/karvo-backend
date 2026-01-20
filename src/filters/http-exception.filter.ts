import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common"
import { Request, Response } from "express"
import { I18nService } from "nestjs-i18n"
import { Lang } from "@/types/Lang"
import { TranslatableException } from "@/utils/exception"

/**
 * Global HTTP Exception Filter - 3 tilli xatolik xabarlari
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly i18n: I18nService<Record<string, unknown>>) {}

  async catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()
    const status = exception.getStatus()
    const lang = this.extractLanguage(request)

    let message = exception.message
    let validationErrors: any[] = []
    let messageArgs: Record<string, any> | undefined

    const exceptionResponse = exception.getResponse()

    // Handle TranslatableException or specific response objects
    if (exception instanceof TranslatableException) {
      message = exception.key
      messageArgs = exception.args || undefined
    } else if (typeof exceptionResponse === "object" && exceptionResponse !== null) {
      if (exceptionResponse["message"]) {
        if (Array.isArray(exceptionResponse["message"])) {
          message = exceptionResponse["message"][0]
          validationErrors = exceptionResponse["message"]
        } else {
          message = exceptionResponse["message"]
        }
      }

      if (exceptionResponse["key"]) {
        message = exceptionResponse["key"] as string
        const { key, ...rest } = exceptionResponse as Record<string, any>
        messageArgs = rest
      }

      if (
        exceptionResponse["error"] === "Bad Request" &&
        Array.isArray(exceptionResponse["message"])
      ) {
        validationErrors = exceptionResponse["message"]
      }
    }

    // Translation logic
    let translatedMessage = message
    const genericMessages = new Set<string>([
      "Bad Request",
      "Unauthorized",
      "Forbidden",
      "Not Found",
      "Conflict",
      "Unprocessable Entity",
      "Internal Server Error",
    ])

    const shouldTranslate =
      !message || message.includes(".") || genericMessages.has(message)

    if (shouldTranslate) {
      try {
        translatedMessage = await this.translateErrorMessage(
          message,
          status,
          lang,
          messageArgs
        )
      } catch {
        translatedMessage = message
      }
    }

    const errorResponse = {
      success: false,
      message: translatedMessage,
      error: HttpStatus[status] || "Unknown Error",
      statusCode: status,
      lang,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(validationErrors.length > 0 && {
        validationErrors,
        details: "Validation failed for the following fields",
        originalMessage: message,
      }),
    }

    // Server logging
    try {
      const skipLoggingCodes = [HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND]
      if (!skipLoggingCodes.includes(status)) {
        if (status === HttpStatus.BAD_REQUEST && validationErrors.length > 0) {
          // eslint-disable-next-line no-console
          console.error("Validation errors:", {
            path: request.url,
            body: request.body,
            errors: validationErrors,
          })
        } else {
          // eslint-disable-next-line no-console
          console.error("Http exception:", {
            status,
            message: translatedMessage,
            originalMessage: message,
            path: request.url,
          })
        }
      }
    } catch {}

    response.status(status).send(errorResponse)
  }

  private extractLanguage(request: Request): Lang {
    // 1. Query parameter'dan
    if (
      request.query?.lang &&
      Object.values(Lang).includes(request.query.lang as Lang)
    ) {
      return request.query.lang as Lang
    }

    // 2. Accept-Language header'dan
    const acceptLanguage = request.headers["accept-language"]
    if (acceptLanguage) {
      const lang = acceptLanguage.split(",")[0]?.split("-")[0]
      if (Object.values(Lang).includes(lang as Lang)) {
        return lang as Lang
      }
    }

    // 3. Default - Uzbek
    return Lang.uz
  }

  private async translateErrorMessage(
    message: string,
    status: number,
    lang: Lang,
    args?: Record<string, any>
  ): Promise<string> {
    try {
      // 1) If message looks like a translation key (contains a dot), translate directly
      if (message && message.includes(".")) {
        const direct = await this.i18n.translate(message, { lang, args })
        if (direct && direct !== message) {
          return direct as string
        }
      }

      // 2) Try under errors namespace
      const translatedMessage = await this.i18n.translate(`errors.${message}`, {
        lang,
        args,
      })

      if (translatedMessage && translatedMessage !== `errors.${message}`) {
        return translatedMessage
      }

      // 3) Only use status-based translation if original message is generic or missing
      const genericMessages = new Set<string>([
        "Bad Request",
        "Unauthorized",
        "Forbidden",
        "Not Found",
        "Conflict",
        "Unprocessable Entity",
        "Internal Server Error",
      ])

      if (!message || genericMessages.has(message)) {
        const statusTranslation = await this.i18n.translate(
          `errors.status.${status}`,
          { lang }
        )
        if (
          statusTranslation &&
          statusTranslation !== `errors.status.${status}`
        ) {
          return statusTranslation
        }
      }

      // Fallback: standart xatolik xabarlari
      const errorMap: Record<string, Record<string, string>> = {
        "Bu telefon raqam allaqachon ro'yxatdan o'tgan": {
          uz: "Bu telefon raqam allaqachon ro'yxatdan o'tgan",
          ru: "Этот номер телефона уже зарегистрирован",
          en: "This phone number is already registered",
        },
        "Telefon raqam topilmadi": {
          uz: "Telefon raqam topilmadi",
          ru: "Номер телефона не найден",
          en: "Phone number not found",
        },
        "Noto'g'ri parol": {
          uz: "Noto'g'ri parol",
          ru: "Неверный пароль",
          en: "Invalid password",
        },
        "Foydalanuvchi topilmadi": {
          uz: "Foydalanuvchi topilmadi",
          ru: "Пользователь не найден",
          en: "User not found",
        },
        "Ruxsat berilmagan": {
          uz: "Ruxsat berilmagan",
          ru: "Доступ запрещен",
          en: "Access denied",
        },
        "Token yaroqsiz": {
          uz: "Token yaroqsiz",
          ru: "Недействительный токен",
          en: "Invalid token",
        },
      }

      // Status code bo'yicha standart xabarlar
      const statusMessages: Record<number, Record<string, string>> = {
        400: {
          uz: "Noto'g'ri so'rov",
          ru: "Неверный запрос",
          en: "Bad Request",
        },
        401: {
          uz: "Avtorizatsiya talab qilinadi",
          ru: "Требуется авторизация",
          en: "Unauthorized",
        },
        403: {
          uz: "Ruxsat berilmagan",
          ru: "Доступ запрещен",
          en: "Forbidden",
        },
        404: {
          uz: "Topilmadi",
          ru: "Не найдено",
          en: "Not Found",
        },
        409: {
          uz: "Konflikt",
          ru: "Конфликт",
          en: "Conflict",
        },
        422: {
          uz: "Ma'lumotlar noto'g'ri",
          ru: "Неверные данные",
          en: "Unprocessable Entity",
        },
        500: {
          uz: "Server xatosi",
          ru: "Ошибка сервера",
          en: "Internal Server Error",
        },
      }

      // Message'ni topish
      const messageKey = Object.keys(errorMap).find((key) =>
        message.toLowerCase().includes(key.toLowerCase())
      )

      if (messageKey && errorMap[messageKey][lang]) {
        return errorMap[messageKey][lang]
      }

      // Status code bo'yicha xabar
      if (statusMessages[status] && statusMessages[status][lang]) {
        return statusMessages[status][lang]
      }

      // Agar hech narsa topilmasa, original message'ni qaytarish
      return message
    } catch (error) {
      // Xatolik bo'lsa, original message'ni qaytarish
      return message
    }
  }
}
