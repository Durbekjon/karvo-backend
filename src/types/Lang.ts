// mavjud enumingizni saqlab qoling
export enum Lang {
  all = "all",
  uz = "uz",
  ru = "ru",
  en = "en",
  UZ = "UZ",
}

// Doimiy ishlatadigan lowercase tur (DB/translationlar uchun)
export type LangLower = "uz" | "ru" | "en"

// Header/DTO dan kelgan qiymatni Lang enum’ga normalize qiladi
export const parseLangToEnum = (v?: string | Lang | null): Lang => {
  const s = String(v ?? "")
    .trim()
    .toLowerCase()
  if (s === "ru") return Lang.ru
  if (s === "en") return Lang.en
  // default
  return Lang.uz
}

// Lang enum’ni har doim 'uz' | 'ru' | 'en' ga olib keladi
export const toLowerLang = (l: Lang): LangLower => {
  switch (l) {
    case Lang.ru:
      return "ru"
    case Lang.en:
      return "en"
    case Lang.uz:
    case Lang.UZ:
    default:
      return "uz"
  }
}
