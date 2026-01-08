import { Test } from '@nestjs/testing';
import { FabricantesController } from './fabricantes.controller';
import { FabricantesService } from './fabricantes.service';

describe('FabricantesController (unit)', () => {
  let controller: FabricantesController;
  const serviceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn()
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FabricantesController],
      providers: [{ provide: FabricantesService, useValue: serviceMock }]
    }).compile();

    controller = moduleRef.get(FabricantesController);
    jest.clearAllMocks();
  });

  it('create() delega en el service', async () => {
    serviceMock.create.mockResolvedValue({ id: 1 });
    await expect(controller.create({ nombre: 'ACME', pais: 'ES' } as any)).resolves.toEqual({ id: 1 });
    expect(serviceMock.create).toHaveBeenCalledWith({ nombre: 'ACME', pais: 'ES' });
  });

  it('findAll() delega en el service', async () => {
    serviceMock.findAll.mockResolvedValue([{ id: 1 }]);
    await expect(controller.findAll()).resolves.toEqual([{ id: 1 }]);
  });

  it('findOne() pasa includeProductos', async () => {
    serviceMock.findOne.mockResolvedValue({ id: 1 });
    await expect(controller.findOne(1, true)).resolves.toEqual({ id: 1 });
    expect(serviceMock.findOne).toHaveBeenCalledWith(1, true);
  });

  it('update() delega en el service', async () => {
    serviceMock.update.mockResolvedValue({ id: 1, pais: 'FR' });
    await expect(controller.update(1, { pais: 'FR' } as any)).resolves.toEqual({ id: 1, pais: 'FR' });
    expect(serviceMock.update).toHaveBeenCalledWith(1, { pais: 'FR' });
  });

  it('remove() devuelve {ok:true}', async () => {
    serviceMock.remove.mockResolvedValue(undefined);
    await expect(controller.remove(1)).resolves.toEqual({ ok: true });
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
