import { i18nValidationMessage } from "nestjs-i18n"

export function generateMessage(key: string, args?: Record<string, any>) {
  return { message: i18nValidationMessage(key, args) }
}
