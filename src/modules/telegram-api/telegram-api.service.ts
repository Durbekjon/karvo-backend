import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdToTelegramPayload, OrderStatusPayload } from '@/types/telegram-payload.interface';
import { OrderStatus } from '@/types/order-status.enum';

interface TelegramInlineKeyboard {
  inline_keyboard: Array<Array<{
    text: string;
    url: string;
  }>>;
}

interface TelegramMessage {
  chat_id: string | number;
  text?: string;
  photo?: string;
  video?: string;
  caption?: string;
  parse_mode?: string;
  reply_markup?: TelegramInlineKeyboard;
}

@Injectable()
export class TelegramApiService {
  private readonly logger = new Logger(TelegramApiService.name)
  private readonly botToken: string
  private readonly apiUrl: string

  constructor(private readonly configService: ConfigService) {
    this.botToken = this.configService.get<string>("TELEGRAM_BOT_TOKEN") || ""
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`
  }

  public async sendAd(payload: AdToTelegramPayload): Promise<boolean> {
    try {
      if (payload.messageVideoUrl) {
        payload.messageText += `\n\n📹<a href="${payload.messageVideoUrl}">Maxsulot videosi</a>`
      }
      payload.messageText += `\n\n💰 Mahsulot narxi:<b> ${payload.price}</b> so'm`
      payload.messageText += `\n🚚 O'zbekiston boylab yetqazib berish xizmati mavjud`

      const inlineKeyboard: TelegramInlineKeyboard = {
        inline_keyboard: [
          [{ text: "📦 Sotib olish", url: payload.productUrl }],
        ],
      }

      if (payload.messagePhotoUrl) {
        const url = payload.messagePhotoUrl as string
        const isVideo = /\.(mp4|mov|m4v|webm)$/i.test(url)

        try {
          if (isVideo) {
            await this.sendVideo(
              Number(payload.telegramId),
              url,
              payload.messageText,
              inlineKeyboard
            )
          } else {
            await this.sendPhoto(
              Number(payload.telegramId),
              url,
              payload.messageText,
              inlineKeyboard
            )
          }
        } catch (mediaError: any) {
          this.logger.warn(
            `Media send failed for ${payload.telegramId}: ${mediaError?.message ?? "unknown error"}. Falling back to text.`
          )
          const fallbackText = `${payload.messageText}`
          await this.sendMessage(
            Number(payload.telegramId),
            fallbackText,
            inlineKeyboard
          )
        }
      } else {
        await this.sendMessage(
          Number(payload.telegramId),
          payload.messageText,
          inlineKeyboard
        )
      }

      return true
    } catch (error: any) {
      this.logger.error(`Failed to send ad to telegram: ${error.message}`)
      return false
    }
  }

  public async sendOrderStatusUpdate(
    payload: OrderStatusPayload
  ): Promise<boolean> {
    try {
      const message = this.formatOrderStatusMessage(payload)

      this.logger.log(
        `Sending notification to ${payload.telegramId} for order ${payload.orderId} with status ${payload.status}`
      )

      await this.sendMessage(Number(payload.telegramId), message)

      this.logger.log(`Successfully sent notification to ${payload.telegramId}`)

      return true
    } catch (error: any) {
      this.logger.error(
        `Failed to send notification to ${payload.telegramId}: ${error.message}`
      )

      // Handle specific Telegram API errors
      if (error.errorCode) {
        const errorCode = error.errorCode
        const description = error.description || "Unknown error"

        if (errorCode === 403) {
          this.logger.warn(
            `User ${payload.telegramId} has blocked the bot or not started it`
          )
        } else if (errorCode === 400) {
          this.logger.warn(
            `Invalid telegramId ${payload.telegramId}: ${description}`
          )
        } else {
          this.logger.error(
            `Telegram API error for ${payload.telegramId}: ${errorCode} - ${description}`
          )
        }
      }
      return false
    }
  }

  // Helper methods for sending messages
  private async sendMessage(
    chatId: number,
    text: string,
    replyMarkup?: TelegramInlineKeyboard
  ): Promise<void> {
    const message: TelegramMessage = {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }

    if (replyMarkup) {
      message.reply_markup = replyMarkup
    }

    const response = await fetch(`${this.apiUrl}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    })

    if (!response.ok) {
      const errorData = await response.json()
      const errorMessage = `Telegram API error: ${errorData.description || response.statusText}`
      const error = new Error(errorMessage)
      ;(error as any).errorCode = errorData.error_code
      ;(error as any).description = errorData.description
      throw error
    }
  }

  private async sendPhoto(
    chatId: number,
    photo: string,
    caption: string,
    replyMarkup?: TelegramInlineKeyboard
  ): Promise<void> {
    const message: TelegramMessage = {
      chat_id: chatId,
      photo,
      caption,
      parse_mode: "HTML",
    }

    if (replyMarkup) {
      message.reply_markup = replyMarkup
    }

    const response = await fetch(`${this.apiUrl}/sendPhoto`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    })

    if (!response.ok) {
      const errorData = await response.json()
      const errorMessage = `Telegram API error: ${errorData.description || response.statusText}`
      const error = new Error(errorMessage)
      ;(error as any).errorCode = errorData.error_code
      ;(error as any).description = errorData.description
      throw error
    }
  }

  private async sendVideo(
    chatId: number,
    video: string,
    caption: string,
    replyMarkup?: TelegramInlineKeyboard
  ): Promise<void> {
    const message: TelegramMessage = {
      chat_id: chatId,
      video,
      caption,
      parse_mode: "HTML",
    }

    if (replyMarkup) {
      message.reply_markup = replyMarkup
    }

    const response = await fetch(`${this.apiUrl}/sendVideo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    })

    if (!response.ok) {
      const errorData = await response.json()
      const errorMessage = `Telegram API error: ${errorData.description || response.statusText}`
      const error = new Error(errorMessage)
      ;(error as any).errorCode = errorData.error_code
      ;(error as any).description = errorData.description
      throw error
    }
  }

  private formatOrderStatusMessage(payload: any): string {
    const statusEmoji = this.getStatusEmoji(payload.status)
    const statusText = this.getStatusText(payload.status)
    const deliveryAddress = payload.deliveryAddress
    const productName = payload.productName
    let message = `📦 <b>Buyurtma holati yangilandi</b>\n\n`
    message += `🆔 Buyurtma raqami: <b>${payload.orderId}</b>\n`
    message += `📊 Holat: ${statusEmoji} <b>${statusText}</b>\n`
    if(payload.status === OrderStatus.DELIVERED) {
      const amountInt = Number(payload.amount?.toString().split(".")[0] || "0");
      const formattedAmount = amountInt
        .toLocaleString("uz-UZ", { maximumFractionDigits: 0 });
      message += `💰 Balansingizga: <b>${formattedAmount} so'm</b> qo'shildi\n`;
    }
    if(deliveryAddress && deliveryAddress !== "Unknown" && deliveryAddress.length > 0) {
      message += `📍 Manzil: <b>${deliveryAddress}</b>\n`
    }
    if(productName && productName.length > 0) {
      message += `✨ Maxsulot: <b>${productName}</b>\n`
    }
    // if (payload.customerName) {
    //   message += `👤 Mijoz: <b>${payload.customerName}</b>\n`
    // }

    // if (payload.orderTotal) {
    //   message += `💰 Jami summa: <b>${payload.orderTotal}</b> so'm\n`
    // }

    // if (payload.deliveryAddress) {
    //   message += `📍 Yetkazib berish manzili: <b>${payload.deliveryAddress}</b>\n`
    // }

    if (payload.estimatedDelivery) {
      message += `⏰ Taxminiy yetkazib berish: <b>${payload.estimatedDelivery}</b>\n`
    }




    // message += `\n📞 Savollar bo'lsa, biz bilan bog'laning!`

    return message
  }

  private getStatusEmoji(status: string): string {
    const statusEmojis: Record<string, string> = {
      new: "🆕",
      pending: "⏳",
      ready_for_delivery: "📦",
      delivering: "🚚",
      delivered: "✅",
      hold: "⏸️",
      rejected: "❌",
      returned: "↩️",
      callback: "📞",
      archived: "📁",
    }
    return statusEmojis[status] || "📊"
  }

  private getStatusText(status: string): string {
    const statusTexts: Record<string, string> = {
      new: "Yangi buyurtma",
      pending: "Kutilmoqda",
      ready_for_delivery: "Dastavkaga tayyor",
      delivering: "Yetkazilmoqda",
      delivered: "Yetkazib berildi",
      hold: "Vaqtincha to'xtatilgan",
      rejected: "Rad etilgan",
      returned: "Qaytarilgan",
      callback: "Qayta qo'ng'iroq kerak",
      archived: "Arxivlangan",
    }
    return statusTexts[status] || status
  }
}
