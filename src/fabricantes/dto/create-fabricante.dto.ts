import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CreateFabricanteDto {
  @ApiProperty({ example: 'ACME S.A.' })
  @IsString()
  @Length(2, 150)
  nombre!: string;

  @ApiPropertyOptional({ example: 'España' })
  @IsOptional()
  @IsString()
  @Length(2, 80)
  pais?: string;
}
