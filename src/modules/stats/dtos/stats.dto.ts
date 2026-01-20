import { ApiProperty } from "@nestjs/swagger"

// Chart Data Format - Frontend Friendly
export class ChartDataPointDto {
  @ApiProperty({
    example: "1",
    description: "Time period identifier (numeric or descriptive)",
  })
  name: string

  @ApiProperty({
    example: 4000,
    description: "Value for the data series",
  })
  value: number

  @ApiProperty({
    example: "2025-01-24",
    description: "Actual date for this data point",
    required: false,
  })
  date?: string
}

export class ChartMetadataDto {
  @ApiProperty({
    example: 224840,
    description: "Total value across all data points",
  })
  total: number

  @ApiProperty({
    example: 2.4,
    description: "Growth percentage compared to previous period",
  })
  growth: number

  @ApiProperty({
    example: "30 kun",
    description: "Selected time period",
  })
  period: string

  @ApiProperty({
    example: "so'nggi 30 kun ichida",
    description: "Period description in local language",
  })
  periodDescription?: string
}

export class ChartResponseDto {
  @ApiProperty({
    type: [ChartDataPointDto],
    description: "Array of chart data points",
  })
  data: ChartDataPointDto[]

  @ApiProperty({
    type: ChartMetadataDto,
    description: "Additional metadata for the chart",
  })
  metadata: ChartMetadataDto
}

// Specific DTOs for each chart type
export class UserGrowthChartResponseDto extends ChartResponseDto {
  // Inherits data and metadata from ChartResponseDto
}

export class SalesChartResponseDto extends ChartResponseDto {
  // Inherits data and metadata from ChartResponseDto
}

export class OrdersChartResponseDto extends ChartResponseDto {
  // Inherits data and metadata from ChartResponseDto
}
