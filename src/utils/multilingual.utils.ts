// Utility functions for multilingual support

export type Language = "uz" | "ru" | "en"

/**
 * Validates and normalizes language code
 */
export function isValidLanguage(lang?: string): lang is Language {
  return lang === "uz" || lang === "ru" || lang === "en"
}

/**
 * Get language from query param, defaults to "uz"
 */
export function getLanguage(lang?: string): Language {
  return isValidLanguage(lang) ? lang : "uz"
}

/**
 * Order status translations in all languages
 */
export const ORDER_STATUS_TRANSLATIONS: Record<
  string,
  { uz: string; ru: string; en: string }
> = {
  new: {
    uz: "Yangi",
    ru: "Новый",
    en: "New",
  },
  pending: {
    uz: "Kutilmoqda",
    ru: "Ожидается",
    en: "Pending",
  },
  delivering: {
    uz: "Yetkazilmoqda",
    ru: "Доставляется",
    en: "Delivering",
  },
  ready_for_delivery: {
    uz: "Yetkazishga tayyor",
    ru: "Готов к доставке",
    en: "Ready for delivery",
  },
  delivered: {
    uz: "Yetkazib berildi",
    ru: "Доставлено",
    en: "Delivered",
  },
  rejected: {
    uz: "Rad etilgan",
    ru: "Отклонено",
    en: "Rejected",
  },
  returned: {
    uz: "Qaytarilgan",
    ru: "Возвращено",
    en: "Returned",
  },
  hold: {
    uz: "To'xtatilgan",
    ru: "Приостановлено",
    en: "Hold",
  },
  archived: {
    uz: "Arxivlangan",
    ru: "Архивировано",
    en: "Archived",
  },
  callback: {
    uz: "Qayta qo'ng'iroq",
    ru: "Обратный звонок",
    en: "Callback",
  },
}

/**
 * Get translated order status for a given language
 */
export function getTranslatedOrderStatus(
  status: string,
  lang: Language = "uz"
): string {
  const normalizedStatus = status.toLowerCase()
  const translation = ORDER_STATUS_TRANSLATIONS[normalizedStatus]
  if (!translation) return status
  return translation[lang]
}

/**
 * Get multilingual order status object
 */
export function getMultilingualOrderStatus(status: string): {
  uz: string
  ru: string
  en: string
} {
  const normalizedStatus = status.toLowerCase()
  const translation = ORDER_STATUS_TRANSLATIONS[normalizedStatus]
  if (!translation) {
    return { uz: status, ru: status, en: status }
  }
  return translation
}

/**
 * Language-aware search matcher for order statuses
 * Maps search terms in any language to corresponding enum values
 */
export const ORDER_STATUS_SEARCH_MAP: Record<string, string[]> = {
  new: ["new", "yangi", "новый"],
  pending: ["pending", "kutilmoqda", "ожидается", "ожидание"],
  delivering: ["delivering", "yetkazilmoqda", "доставляется", "доставка"],
  ready_for_delivery: [
    "ready_for_delivery",
    "ready for delivery",
    "yetkazishga tayyor",
    "готов к доставке",
    "готов к отправке",
  ],
  delivered: ["delivered", "yetkazib berildi", "доставлено", "доставлен"],
  rejected: ["rejected", "rad etilgan", "отклонено", "отклонен"],
  returned: ["returned", "qaytarilgan", "возвращено", "возвращен"],
  hold: ["hold", "to'xtatilgan", "приостановлено", "приостановлен"],
  archived: ["archived", "arxivlangan", "архивировано", "архивирован"],
  callback: ["callback", "qayta qo'ng'iroq", "обратный звонок"],
}

/**
 * Find matching order statuses from search term
 * Supports multilingual search (case-insensitive)
 */
export function findMatchingOrderStatuses(searchTerm: string): string[] {
  const normalized = searchTerm.toLowerCase().trim()
  if (!normalized) return []

  const matches: string[] = []
  for (const [status, variants] of Object.entries(ORDER_STATUS_SEARCH_MAP)) {
    if (variants.some((v) => v.toLowerCase().includes(normalized))) {
      matches.push(status)
    }
  }
  return matches
}

/**
 * Region translations (example - adjust based on your region constants)
 */
export const REGION_TRANSLATIONS: Record<string, { uz: string; ru: string; en: string }> = {
  // Add your regions here based on region.constants
  tashkent: { uz: "Toshkent", ru: "Ташкент", en: "Tashkent" },
  // Add more regions as needed
}

/**
 * Detect if search term matches a region in any language
 */
export function findMatchingRegions(
  searchTerm: string,
  regionMap?: Record<number, { uz?: string; ru?: string; en?: string }>
): number[] {
  const normalized = searchTerm.toLowerCase().trim()
  if (!normalized || !regionMap) return []

  const matches: number[] = []
  for (const [id, names] of Object.entries(regionMap)) {
    const regionId = parseInt(id)
    if (isNaN(regionId)) continue

    if (
      names.uz?.toLowerCase().includes(normalized) ||
      names.ru?.toLowerCase().includes(normalized) ||
      names.en?.toLowerCase().includes(normalized)
    ) {
      matches.push(regionId)
    }
  }
  return matches
}

