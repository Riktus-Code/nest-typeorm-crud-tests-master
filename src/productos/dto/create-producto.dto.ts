import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsPositive, IsString, Length, Min } from 'class-validator';

export class CreateProductoDto {
  @ApiProperty({ example: 'Teclado mecánico' })
  @IsString()
  @Length(2, 180)
  nombre!: string;

  @ApiProperty({ example: 49.99, description: 'Precio (EUR)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  precio!: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(0)
  stock!: number;

  @ApiProperty({ example: 1, description: 'ID del fabricante' })
  @IsInt()
  @Min(1)
  fabricanteId!: number;
}
