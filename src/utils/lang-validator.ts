/**
 * Language validation utility
 */

export const SUPPORTED_LANGUAGES = ["uz", "ru", "en"] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

/**
 * Validates if the provided language is supported
 * @param lang - Language code to validate
 * @returns boolean - true if language is valid and supported
 */
export function isValidLanguage(lang?: string): lang is SupportedLanguage {
  return !!(
    lang &&
    lang !== "undefined" &&
    lang.trim() !== "" &&
    SUPPORTED_LANGUAGES.includes(lang as SupportedLanguage)
  )
}

/**
 * Gets default language if provided language is invalid
 * @param lang - Language code to validate
 * @param defaultLang - Default language to return if invalid (default: 'uz')
 * @returns SupportedLanguage - Valid language code
 */
export function getValidLanguage(
  lang?: string,
  defaultLang: SupportedLanguage = "uz"
): SupportedLanguage {
  return isValidLanguage(lang) ? lang : defaultLang
}

/**
 * Language-specific messages for common operations
 */
export const LANGUAGE_MESSAGES = {
  uz: {
    productDeleted: "Mahsulot muvaffaqiyatli o'chirildi",
    productNotFound: "Mahsulot topilmadi",
    productCreated: "Mahsulot muvaffaqiyatli yaratildi",
    productUpdated: "Mahsulot muvaffaqiyatli yangilandi",
  },
  ru: {
    productDeleted: "Продукт успешно удален",
    productNotFound: "Продукт не найден",
    productCreated: "Продукт успешно создан",
    productUpdated: "Продукт успешно обновлен",
  },
  en: {
    productDeleted: "Product deleted successfully",
    productNotFound: "Product not found",
    productCreated: "Product created successfully",
    productUpdated: "Product updated successfully",
  },
} as const
