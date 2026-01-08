import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fabricante } from '../fabricantes/fabricante.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './producto.entity';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto) private readonly productosRepo: Repository<Producto>,
    @InjectRepository(Fabricante) private readonly fabricantesRepo: Repository<Fabricante>
  ) {}

  async create(dto: CreateProductoDto): Promise<Producto> {
    await this.ensureFabricanteExists(dto.fabricanteId);

    const entity = this.productosRepo.create({
      nombre: dto.nombre,
      precio: dto.precio.toFixed(2),
      stock: dto.stock,
      fabricanteId: dto.fabricanteId
    });

    return this.productosRepo.save(entity);
  }

  async findAll(): Promise<Producto[]> {
    return this.productosRepo.find({
      order: { id: 'ASC' },
      relations: { fabricante: true }
    });
  }

  async findOne(id: number): Promise<Producto> {
    const producto = await this.productosRepo.findOne({
      where: { id },
      relations: { fabricante: true }
    });
    if (!producto) throw new NotFoundException(`Producto ${id} no existe`);
    return producto;
  }

  async update(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const producto = await this.productosRepo.findOne({ where: { id } });
    if (!producto) throw new NotFoundException(`Producto ${id} no existe`);

    if (dto.fabricanteId !== undefined) {
      await this.ensureFabricanteExists(dto.fabricanteId);
      producto.fabricanteId = dto.fabricanteId;
    }

    if (dto.nombre !== undefined) producto.nombre = dto.nombre;
    if (dto.stock !== undefined) producto.stock = dto.stock;
    if (dto.precio !== undefined) producto.precio = dto.precio.toFixed(2);

    await this.productosRepo.save(producto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const res = await this.productosRepo.delete(id);
    if (!res.affected) throw new NotFoundException(`Producto ${id} no existe`);
  }

  private async ensureFabricanteExists(id: number): Promise<void> {
    const exists = await this.fabricantesRepo.exists({ where: { id } });
    if (!exists) throw new NotFoundException(`Fabricante ${id} no existe`);
  }
}
