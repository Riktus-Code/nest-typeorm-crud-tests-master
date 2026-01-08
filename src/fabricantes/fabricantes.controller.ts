import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreateFabricanteDto } from './dto/create-fabricante.dto';
import { UpdateFabricanteDto } from './dto/update-fabricante.dto';
import { FabricantesService } from './fabricantes.service';

@ApiTags('/fabricantes')
@Controller('fabricantes')
export class FabricantesController {
  constructor(private readonly service: FabricantesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear fabricante' })
  create(@Body() dto: CreateFabricanteDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar fabricantes' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener fabricante por id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiQuery({ name: 'includeProductos', required: false, type: Boolean })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('includeProductos') includeProductos?: boolean
  ) {
    return this.service.findOne(id, includeProductos);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar fabricante' })
  @ApiParam({ name: 'id', type: Number })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFabricanteDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Borrar fabricante (si no tiene productos)' })
  @ApiParam({ name: 'id', type: Number })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.remove(id);
    return { ok: true };
  }
}
