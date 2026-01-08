import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from '../productos/producto.entity';
import { CreateFabricanteDto } from './dto/create-fabricante.dto';
import { UpdateFabricanteDto } from './dto/update-fabricante.dto';
import { Fabricante } from './fabricante.entity';

@Injectable()
export class FabricantesService {
  constructor(
    @InjectRepository(Fabricante) private readonly fabricantesRepo: Repository<Fabricante>,
    @InjectRepository(Producto) private readonly productosRepo: Repository<Producto>
  ) {}

  async create(dto: CreateFabricanteDto): Promise<Fabricante> {
    const entity = this.fabricantesRepo.create(dto);
    return this.fabricantesRepo.save(entity);
  }

  async findAll(): Promise<Fabricante[]> {
    return this.fabricantesRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number, includeProductos = false): Promise<Fabricante> {
    const fabricante = await this.fabricantesRepo.findOne({
      where: { id },
      relations: includeProductos ? { productos: true } : undefined
    });
    if (!fabricante) throw new NotFoundException(`Fabricante ${id} no existe`);
    return fabricante;
  }

  async update(id: number, dto: UpdateFabricanteDto): Promise<Fabricante> {
    const fabricante = await this.findOne(id);
    Object.assign(fabricante, dto);
    return this.fabricantesRepo.save(fabricante);
  }

  async remove(id: number): Promise<void> {
    // Evitar borrar si hay productos asociados (mejor UX que un error SQL)
    const count = await this.productosRepo.count({ where: { fabricanteId: id } });
    if (count > 0) {
      throw new BadRequestException(
        `No se puede borrar el fabricante ${id} porque tiene ${count} producto(s) asociado(s)`
      );
    }

    const res = await this.fabricantesRepo.delete(id);
    if (!res.affected) throw new NotFoundException(`Fabricante ${id} no existe`);
  }
}
