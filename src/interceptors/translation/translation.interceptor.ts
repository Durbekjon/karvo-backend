import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common"
import { Observable, from } from "rxjs"
import { mergeMap } from "rxjs/operators"
import { I18nService } from "nestjs-i18n"
import { Lang } from "src/types/Lang"

/**
 * Translation Interceptor - API javoblarini tarjima qilish
 * Barcha API javoblarida message'larni tanlangan tilda qaytaradi
 */
@Injectable()
export class TranslationInterceptor implements NestInterceptor {
  constructor(private readonly i18n: I18nService<Record<string, unknown>>) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest()
    const lang = this.extractLanguage(request)

    // Agar lang parametri yo'q bo'lsa, response'ni o'zgartirmasdan qaytarish
    if (!lang) {
      return next.handle()
    }

    return next
      .handle()
      .pipe(mergeMap(async (data) => await this.translateResponse(data, lang)))
  }

  private extractLanguage(request: any): Lang | null {
    // 1. Query parameter'dan - faqat aniq berilgan bo'lsa
    if (
      request.query?.lang &&
      request.query.lang !== "undefined" &&
      request.query.lang.trim() !== "" &&
      Object.values(Lang).includes(request.query.lang)
    ) {
      return request.query.lang as Lang
    }

    // Agar lang parametri yo'q bo'lsa, null qaytarish (3 tilda format uchun)
    return null
  }

  private async translateResponse(data: any, lang: Lang): Promise<any> {
    if (!data) return data

    // Array bo'lsa, har bir elementni tarjima qil
    if (Array.isArray(data)) {
      const translatedArray: any[] = []
      for (const item of data) {
        translatedArray.push(await this.translateResponse(item, lang))
      }
      return translatedArray
    }

    // Object bo'lsa
    if (typeof data === "object") {
      const translated = { ...data }

      // Success message'larni tarjima qil
      if (translated.message) {
        translated.message = await this.translateMessage(
          translated.message,
          lang
        )
      }

      // Pagination response uchun
      if (translated.data && Array.isArray(translated.data)) {
        const translatedData: any[] = []
        for (const item of translated.data) {
          translatedData.push(await this.translateResponse(item, lang))
        }
        translated.data = translatedData
      }

      // Entity'lardagi translation'larni filter qil - faqat lang parametri mavjud bo'lganda
      if (
        lang &&
        translated.translations &&
        Array.isArray(translated.translations)
      ) {
        const translation =
          translated.translations.find((t) => t.lang === lang) ||
          translated.translations.find((t) => t.lang === "uz") ||
          translated.translations[0]

        if (translation) {
          translated.title = translation.title
          translated.description = translation.description
          translated.name = translation.name
          delete translated.translations // Translation array'ni olib tashla
        }
      }

      return translated
    }

    return data
  }

  private async translateMessage(message: string, lang: Lang): Promise<string> {
    try {
      // I18n service orqali tarjima qilish
      const translatedMessage = await this.i18n.translate(`common.${message}`, {
        lang,
      })

      // Agar tarjima topilsa, uni qaytarish
      if (translatedMessage && translatedMessage !== `common.${message}`) {
        return translatedMessage
      }

      // Messages ichidan qidirish
      const messagesTranslation = await this.i18n.translate(
        `common.messages.${message}`,
        { lang }
      )
      if (
        messagesTranslation &&
        messagesTranslation !== `common.messages.${message}`
      ) {
        return messagesTranslation
      }

      // Fallback: standart message'lar
      const messageMap: Record<string, Record<string, string>> = {
        created: {
          uz: "Muvaffaqiyatli yaratildi",
          ru: "Успешно создано",
          en: "Successfully created",
        },
        updated: {
          uz: "Muvaffaqiyatli yangilandi",
          ru: "Успешно обновлено",
          en: "Successfully updated",
        },
        deleted: {
          uz: "Muvaffaqiyatli o'chirildi",
          ru: "Успешно удалено",
          en: "Successfully deleted",
        },
        success: {
          uz: "Muvaffaqiyatli bajarildi",
          ru: "Успешно выполнено",
          en: "Successfully completed",
        },
        otp_sent: {
          uz: "Tasdiqlash kodi yuborildi",
          ru: "Код подтверждения отправлен",
          en: "Verification code sent",
        },
        register_success: {
          uz: "Muvaffaqiyatli ro'yxatdan o'tdingiz",
          ru: "Вы успешно зарегистрированы",
          en: "You have successfully registered",
        },
        login_success: {
          uz: "Tizimga muvaffaqiyatli kirdingiz",
          ru: "Вы успешно вошли в систему",
          en: "You have successfully logged in",
        },
      }

      // Message key'ni topish
      const messageKey = Object.keys(messageMap).find((key) =>
        message.toLowerCase().includes(key.toLowerCase())
      )

      if (messageKey && messageMap[messageKey][lang]) {
        return messageMap[messageKey][lang]
      }

      // Agar hech narsa topilmasa, original message'ni qaytarish
      return message
    } catch (error) {
      // Xatolik bo'lsa, original message'ni qaytarish
      return message
    }
  }
}
