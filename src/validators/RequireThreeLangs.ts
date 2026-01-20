import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from "class-validator"
import { Lang } from "src/types/Lang"

export function RequireThreeLangs(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: "requireThreeLangs",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any[], args: ValidationArguments) {
          if (!Array.isArray(value)) return false

          // Exactly 3 translations required
          if (value.length !== 3) return false

          const langs = value.map((v) => v.lang)
          const requiredLangs = [Lang.uz, Lang.ru, Lang.en]

          // Check if all required languages are present
          return requiredLangs.every((lang) => langs.includes(lang))
        },
        defaultMessage(args: ValidationArguments) {
          return `Translations must contain exactly uz, ru, and en languages`
        },
      },
    })
  }
}
