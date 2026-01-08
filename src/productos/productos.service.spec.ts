import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeleteResult, Repository } from 'typeorm';
import { Fabricante } from '../fabricantes/fabricante.entity';
import { Producto } from './producto.entity';
import { ProductosService } from './productos.service';

function createRepoMock<T extends object>() {
  return {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn()
  } as unknown as jest.Mocked<Repository<T>>;
}

describe('ProductosService (unit)', () => {
  let service: ProductosService;
  let productosRepo: jest.Mocked<Repository<Producto>>;
  let fabricantesRepo: jest.Mocked<Repository<Fabricante>>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductosService,
        { provide: getRepositoryToken(Producto), useValue: createRepoMock<Producto>() },
        { provide: getRepositoryToken(Fabricante), useValue: createRepoMock<Fabricante>() }
      ]
    }).compile();

    service = moduleRef.get(ProductosService);
    productosRepo = moduleRef.get(getRepositoryToken(Producto));
    fabricantesRepo = moduleRef.get(getRepositoryToken(Fabricante));
  });

  it('create() lanza 404 si el fabricante no existe', async () => {
    fabricantesRepo.exists.mockResolvedValue(false);

    await expect(
      service.create({ nombre: 'X', precio: 1.23, stock: 1, fabricanteId: 999 })
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('create() guarda un producto (precio se persiste como string)', async () => {
    fabricantesRepo.exists.mockResolvedValue(true);

    const created = { id: 1, nombre: 'Teclado', precio: '19.99', stock: 5, fabricanteId: 1 } as Producto;
    productosRepo.create.mockReturnValue(created);
    productosRepo.save.mockResolvedValue(created);

    const res = await service.create({ nombre: 'Teclado', precio: 19.99, stock: 5, fabricanteId: 1 });

    expect(productosRepo.create).toHaveBeenCalledWith({
      nombre: 'Teclado',
      precio: '19.99',
      stock: 5,
      fabricanteId: 1
    });
    expect(res).toEqual(created);
  });

  it('findAll() incluye el fabricante en la relación', async () => {
    const list = [{ id: 1 } as Producto];
    productosRepo.find.mockResolvedValue(list);

    const res = await service.findAll();

    expect(productosRepo.find).toHaveBeenCalledWith({
      order: { id: 'ASC' },
      relations: { fabricante: true }
    });
    expect(res).toEqual(list);
  });

  it('update() cambia fabricanteId si existe', async () => {
    fabricantesRepo.exists.mockResolvedValue(true);
    productosRepo.findOne
      .mockResolvedValueOnce({ id: 7, nombre: 'P', precio: '1.00', stock: 0, fabricanteId: 1 } as Producto)
      .mockResolvedValueOnce({
        id: 7,
        nombre: 'P',
        precio: '1.00',
        stock: 0,
        fabricanteId: 2,
        fabricante: { id: 2 } as any
      } as any);

    productosRepo.save.mockResolvedValue({ id: 7 } as any);

    const res = await service.update(7, { fabricanteId: 2 });
    expect(res.fabricanteId).toBe(2);
  });

  it('remove() lanza 404 si no existe', async () => {
    productosRepo.delete.mockResolvedValue({ affected: 0 } as DeleteResult);
    await expect(service.remove(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
