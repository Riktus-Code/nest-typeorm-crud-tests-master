import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeleteResult, Repository } from 'typeorm';
import { Producto } from '../productos/producto.entity';
import { Fabricante } from './fabricante.entity';
import { FabricantesService } from './fabricantes.service';

function createRepoMock<T extends object>() {
  return {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
    count: jest.fn()
  } as unknown as jest.Mocked<Repository<T>>;
}

describe('FabricantesService (unit)', () => {
  let service: FabricantesService;
  let fabricantesRepo: jest.Mocked<Repository<Fabricante>>;
  let productosRepo: jest.Mocked<Repository<Producto>>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        FabricantesService,
        { provide: getRepositoryToken(Fabricante), useValue: createRepoMock<Fabricante>() },
        { provide: getRepositoryToken(Producto), useValue: createRepoMock<Producto>() }
      ]
    }).compile();

    service = moduleRef.get(FabricantesService);
    fabricantesRepo = moduleRef.get(getRepositoryToken(Fabricante));
    productosRepo = moduleRef.get(getRepositoryToken(Producto));
  });

  it('create() guarda un fabricante', async () => {
    const created = { id: 1, nombre: 'ACME', pais: 'ES' } as Fabricante;
    fabricantesRepo.create.mockReturnValue(created);
    fabricantesRepo.save.mockResolvedValue(created);

    const res = await service.create({ nombre: 'ACME', pais: 'ES' });

    expect(fabricantesRepo.create).toHaveBeenCalledWith({ nombre: 'ACME', pais: 'ES' });
    expect(fabricantesRepo.save).toHaveBeenCalledWith(created);
    expect(res).toEqual(created);
  });

  it('findAll() devuelve fabricantes ordenados', async () => {
    const list = [{ id: 1 }, { id: 2 }] as Fabricante[];
    fabricantesRepo.find.mockResolvedValue(list);

    const res = await service.findAll();

    expect(fabricantesRepo.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
    expect(res).toEqual(list);
  });

  it('findOne() lanza 404 si no existe', async () => {
    fabricantesRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('findOne(includeProductos=true) pide la relación productos', async () => {
    const fab = { id: 1, nombre: 'ACME', productos: [] } as Fabricante;
    fabricantesRepo.findOne.mockResolvedValue(fab);

    const res = await service.findOne(1, true);

    expect(fabricantesRepo.findOne).toHaveBeenCalledWith({
      where: { id: 1 },
      relations: { productos: true }
    });
    expect(res).toEqual(fab);
  });

  it('update() actualiza campos y guarda', async () => {
    const fab = { id: 1, nombre: 'ACME', pais: 'ES' } as Fabricante;
    fabricantesRepo.findOne.mockResolvedValue(fab);
    fabricantesRepo.save.mockImplementation(async (x) => x as any);

    const res = await service.update(1, { pais: 'FR' });

    expect(res.pais).toBe('FR');
    expect(fabricantesRepo.save).toHaveBeenCalled();
  });

  it('remove() bloquea borrado si hay productos asociados', async () => {
    productosRepo.count.mockResolvedValue(2);

    await expect(service.remove(1)).rejects.toBeInstanceOf(BadRequestException);
    expect(productosRepo.count).toHaveBeenCalledWith({ where: { fabricanteId: 1 } });
    expect(fabricantesRepo.delete).not.toHaveBeenCalled();
  });

  it('remove() lanza 404 si no existe', async () => {
    productosRepo.count.mockResolvedValue(0);
    fabricantesRepo.delete.mockResolvedValue({ affected: 0 } as DeleteResult);

    await expect(service.remove(123)).rejects.toBeInstanceOf(NotFoundException);
  });
});
