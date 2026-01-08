import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Producto } from '../productos/producto.entity';
import { FabricantesController } from './fabricantes.controller';
import { Fabricante } from './fabricante.entity';
import { FabricantesService } from './fabricantes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Fabricante, Producto])],
  controllers: [FabricantesController],
  providers: [FabricantesService],
  exports: [FabricantesService]
})
export class FabricantesModule {}
