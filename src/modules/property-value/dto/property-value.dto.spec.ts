import { plainToInstance } from "class-transformer"
import { validate } from "class-validator"
import { Lang } from "src/types/Lang"
import { CreatePropertyValueDto } from "./create-property-value.dto"

describe("CreatePropertyValueDto", () => {
  it("should pass validation with valid data", async () => {
    const input = {
      property: { id: "cbbdeccc-9875-4c97-9a00-3b03f434f7c7" },
      translations: [
        {
          lang: Lang.UZ,
          value: "Qora",
        },
      ],
    }

    const instance = plainToInstance(CreatePropertyValueDto, input)
    const errors = await validate(instance)

    expect(errors.length).toBe(0)
  })

  it("should fail if property id is not a UUID", async () => {
    const input = {
      property: "invalid-uuid",
      translations: [
        {
          lang: Lang.UZ,
          value: "Qora",
        },
      ],
    }

    const instance = plainToInstance(CreatePropertyValueDto, input)
    const errors = await validate(instance)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("property")
  })

  it("should fail if translations is empty", async () => {
    const input = {
      property: { id: "cbbdeccc-9875-4c97-9a00-3b03f434f7c7" },
      translations: [],
    }

    const instance = plainToInstance(CreatePropertyValueDto, input)
    const errors = await validate(instance)

    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("translations")
  })

  it("should fail if translation value is missing", async () => {
    const input = {
      propertyId: "cbbdeccc-9875-4c97-9a00-3b03f434f7c7",
      translations: [
        {
          lang: Lang.UZ,
        },
      ],
    }

    const instance = plainToInstance(CreatePropertyValueDto, input)
    const errors = await validate(instance)
    expect(errors.length).toBeGreaterThan(0)
    const translationError = errors.find((e) => e.property === "translations")
    expect(translationError).toBeDefined()
    if (!translationError) {
      return
    }
    expect(translationError.children).toBeDefined()
    if (!translationError.children) {
      return
    }
    expect(translationError.children.length).toBeGreaterThan(0)
    const translationChildren = translationError.children[0].children?.find(
      (e) => e.property === "value"
    )

    expect(translationChildren).toBeDefined()
  })
})
