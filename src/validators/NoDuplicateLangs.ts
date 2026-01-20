import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from "class-validator"

export function NoDuplicateLangs(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: "noDuplicateLangs",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any[], args: ValidationArguments) {
          if (!Array.isArray(value)) return false
          const langs = value.map((v) => v.lang)
          return new Set(langs).size === langs.length
        },
        defaultMessage(args: ValidationArguments) {
          return `Translations must have unique language codes`
        },
      },
    })
  }
}
