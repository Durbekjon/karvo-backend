// src/utils/exception.filter.ts
import { Catch, ArgumentsHost, HttpStatus } from "@nestjs/common"
import { BaseExceptionFilter, HttpAdapterHost } from "@nestjs/core"
import { I18nService, I18nValidationException } from "nestjs-i18n"
import { ValidationError } from "class-validator"

// Define the shape of the desired error object
interface ValidationErrorObject {
  [field: string]: string[]
}

// Helper function to recursively build the error object
function buildErrorObject(
  validationErrors: ValidationError[],
  i18n: I18nService,
  currentPath: string = ""
): ValidationErrorObject {
  const errors: ValidationErrorObject = {}

  ;(validationErrors || []).forEach((error) => {
    // Determine the path for the current property
    // Handle array indices correctly for output (e.g., translations[0].name)
    const propertyPath = currentPath
      ? `${currentPath}.${error.property}`
      : error.property

    // If there are constraints, translate them and add to the errors object
    if (error.constraints) {
      Object.keys(error.constraints).forEach((key) => {
        const messageKey = error.constraints![key]
        const [translationKey, argsString] = String(messageKey).split("|")
        let args: Record<string, any> = {}

        if (argsString) {
          try {
            args = JSON.parse(argsString)
          } catch {
            // Fallback if argsString is not valid JSON
            args = { value: (error as any).value }
          }
        }

        // This is important: Pass a generic "property" string to the translation
        // if your existing translation messages don't use {property}
        // If they DO use {property}, then ensure args.property is set here:
        // args.property = propertyPath;

        const translatedMessage = i18n.t(translationKey, { args }) as string // Actual translation happens here

        // Initialize array for this property if it doesn't exist
        if (!errors[propertyPath]) {
          errors[propertyPath] = []
        }
        errors[propertyPath].push(translatedMessage)
      })
    }

    // Recursively handle children (nested errors)
    if (error.children && error.children.length > 0) {
      const nestedErrors = buildErrorObject(
        error.children as any,
        i18n,
        propertyPath
      )
      // Merge nested errors into the main errors object
      Object.assign(errors, nestedErrors)
    }
  })

  return errors
}

@Catch(I18nValidationException)
export class CustomI18nValidationExceptionFilter extends BaseExceptionFilter {
  constructor(
    private readonly i18n: I18nService,
    applicationRef: HttpAdapterHost
    // @Inject("I18N_OPTIONS") private readonly i18nOptions: I18nOptions
  ) {
    super(applicationRef.httpAdapter)
  }

  catch(exception: I18nValidationException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse()
    const request = ctx.getRequest()

    const status = HttpStatus.BAD_REQUEST

    // Get the language from the request context (resolved by I18nResolver)
    const lang = request?.i18nLang
    //@ts-ignore
    // Set the locale for this request context if it's not already

    // Build the structured error object
    const validationErrorObject = buildErrorObject(
      exception.errors as any,
      this.i18n
    )

    response.status(status).send({
      statusCode: status,
      // If there are no specific validation errors (e.g., from forbidden fields),
      // provide a general message or an empty object.
      message:
        Object.keys(validationErrorObject).length > 0
          ? validationErrorObject
          : { general: ["Validation failed"] },
      error: "Bad Request",
      timestamp: new Date().toISOString(),
      path: request?.url,
      lang,
    })
  }
}
