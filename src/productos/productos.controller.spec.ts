import { Test } from '@nestjs/testing';
import { ProductosController } from './productos.controller';
import { ProductosService } from './productos.service';

describe('ProductosController (unit)', () => {
  let controller: ProductosController;
  const serviceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn()
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProductosController],
      providers: [{ provide: ProductosService, useValue: serviceMock }]
    }).compile();

    controller = moduleRef.get(ProductosController);
    jest.clearAllMocks();
  });

  it('create() delega en el service', async () => {
    serviceMock.create.mockResolvedValue({ id: 1 });
    await expect(
      controller.create({ nombre: 'Teclado', precio: 19.99, stock: 5, fabricanteId: 1 } as any)
    ).resolves.toEqual({ id: 1 });

    expect(serviceMock.create).toHaveBeenCalledWith({
      nombre: 'Teclado',
      precio: 19.99,
      stock: 5,
      fabricanteId: 1
    });
  });

  it('findAll() delega en el service', async () => {
    serviceMock.findAll.mockResolvedValue([{ id: 1 }]);
    await expect(controller.findAll()).resolves.toEqual([{ id: 1 }]);
  });

  it('findOne() delega en el service', async () => {
    serviceMock.findOne.mockResolvedValue({ id: 10 });
    await expect(controller.findOne(10)).resolves.toEqual({ id: 10 });
    expect(serviceMock.findOne).toHaveBeenCalledWith(10);
  });

  it('update() delega en el service', async () => {
    serviceMock.update.mockResolvedValue({ id: 10, stock: 3 });
    await expect(controller.update(10, { stock: 3 } as any)).resolves.toEqual({ id: 10, stock: 3 });
    expect(serviceMock.update).toHaveBeenCalledWith(10, { stock: 3 });
  });

  it('remove() devuelve {ok:true}', async () => {
    serviceMock.remove.mockResolvedValue(undefined);
    await expect(controller.remove(10)).resolves.toEqual({ ok: true });
    expect(serviceMock.remove).toHaveBeenCalledWith(10);
  });
});
