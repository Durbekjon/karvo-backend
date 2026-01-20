import { plainToInstance } from "class-transformer"
import { validate } from "class-validator"
import { ObjectWithId } from "src/types/IdInterface"
import { Lang } from "src/types/Lang"
import { CreateSubcategoryDto } from "./create-subcategory.dto"
import { UpdateSubcategoryDto } from "./update-subcategory.dto"

describe("Subcategory DTO Validation", () => {
  const validCategory: ObjectWithId = {
    id: "6b7a5a58-08e6-45dc-90cb-981d9c08a4b1",
  }

  const validTranslation = {
    lang: Lang.uz,
    name: "Smartphones",
  }

  it("should validate CreateSubcategoryDto with valid data", async () => {
    const dto = plainToInstance(CreateSubcategoryDto, {
      category: validCategory,
      translations: [validTranslation],
    })

    const errors = await validate(dto)
    expect(errors.length).toBe(0)
  })

  it("should fail if category is missing", async () => {
    const dto = plainToInstance(CreateSubcategoryDto, {
      translations: [validTranslation],
    })

    const errors = await validate(dto)
    expect(errors.some((e) => e.property === "category")).toBe(true)
  })

  it("should fail if translations are missing or empty", async () => {
    const dto = plainToInstance(CreateSubcategoryDto, {
      category: validCategory,
      translations: [],
    })

    const errors = await validate(dto)
    expect(errors.some((e) => e.property === "translations")).toBe(true)
  })

  it("should validate UpdateSubcategoryDto partially", async () => {
    const dto = plainToInstance(UpdateSubcategoryDto, {
      translations: [
        {
          lang: Lang.ru,
          name: "Смартфоны",
        },
      ],
    })

    const errors = await validate(dto)
    expect(errors.length).toBe(0)
  })

  it("should fail if translation has invalid lang", async () => {
    const dto = plainToInstance(CreateSubcategoryDto, {
      category: validCategory,
      translations: [
        {
          lang: "xx",
          name: "Invalid lang",
        },
      ],
    })

    const errors = await validate(dto)

    expect(errors.length).toBeGreaterThan(0)
    //expect(errors[0].children?.[0].constraints).toBeDefined()
  })
})
