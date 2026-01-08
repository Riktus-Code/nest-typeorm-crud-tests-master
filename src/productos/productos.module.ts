import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Fabricante } from '../fabricantes/fabricante.entity';
import { Producto } from './producto.entity';
import { ProductosController } from './productos.controller';
import { ProductosService } from './productos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Producto, Fabricante])],
  controllers: [ProductosController],
  providers: [ProductosService]
})
export class ProductosModule {}
