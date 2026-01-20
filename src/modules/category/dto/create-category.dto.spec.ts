import { plainToInstance } from "class-transformer"
import { validate } from "class-validator"
import { Lang } from "src/types/Lang"
import { CreateCategoryDto } from "./create-category.dto"

describe("CreateCategoryDto Validation", () => {
  it("should validate successfully with correct data", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "https://example.com/icon.png",
      translations: [
        { lang: Lang.en, name: "Electronics" },
        { lang: Lang.uz, name: "Elektronika" },
      ],
    })

    const errors = await validate(dto)
    expect(errors.length).toBe(0)
  })

  it("should fail if iconUrl is invalid URL", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "invalid-url",
      translations: [{ lang: Lang.en, name: "Electronics" }],
    })

    const errors = await validate(dto)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("iconUrl")
  })
  it("should fail if translations is not defined", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "https://example.com/icon.png",
    })
    const errors = await validate(dto)

    expect(errors.length).toBeGreaterThan(0)
    expect(
      errors.find((e) => {
        if (e.property === "translations" && e.constraints!["isArray"]) {
          return e
        }
      })
    ).toBeDefined()
  })
  it("should fail if translations array is empty", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "https://example.com/icon.png",
      translations: [],
    })

    const errors = await validate(dto)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("translations")
  })

  it("should fail if duplicate langs in translations", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "https://example.com/icon.png",
      translations: [
        { lang: Lang.en, name: "Electronics" },
        { lang: Lang.en, name: "Electronics Duplicate" },
      ],
    })

    const errors = await validate(dto)
    expect(errors.length).toBeGreaterThan(0)
    const translationsErrors = errors.find((e) => e.property === "translations")
    expect(translationsErrors).toBeDefined()
    // You can also inspect constraints for your NoDuplicateLangs message
  })

  it("should fail if translation name is empty", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      iconUrl: "https://example.com/icon.png",
      translations: [{ lang: Lang.en, name: "" }],
    })

    const errors = await validate(dto)
    expect(errors.length).toBeGreaterThan(0)
    const translationsErrors = errors.find((e) => e.property === "translations")
    expect(translationsErrors).toBeDefined()
  })
})
