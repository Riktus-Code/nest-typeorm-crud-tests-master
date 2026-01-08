import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { MySqlContainer, StartedMySqlContainer } from "@testcontainers/mysql";

describe('CRUD (e2e, MySQL con testcontainers)', () => {
  let app: INestApplication;
  let mysql: StartedMySqlContainer;

  beforeAll(async () => {
    // Arranque de MySQL en Docker (necesario para ejecutar test:e2e)
    jest.setTimeout(120_000);

    mysql = await new MySqlContainer('mysql:8.0')
      .withDatabase('nest_e2e')
      .withUsername('app')
      .withUserPassword('app')
      .start();

    process.env.DB_HOST = mysql.getHost();
    process.env.DB_PORT = String(mysql.getPort());
    process.env.DB_USER = mysql.getUsername();
    process.env.DB_PASSWORD = mysql.getUserPassword();
    process.env.DB_NAME = mysql.getDatabase();
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.DB_DROP_SCHEMA = 'true';
    process.env.DB_LOGGING = 'false';

    const { AppModule } = await import('../src/app.module');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true
      })
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mysql.stop();
  });

  it('crea fabricante + producto, lista productos y valida borrados', async () => {
    const http = app.getHttpServer();

    const fabRes = await request(http)
      .post('/fabricantes')
      .send({ nombre: 'ACME', pais: 'ES' })
      .expect(201);

    const fabricanteId = fabRes.body.id;
    expect(typeof fabricanteId).toBe('number');

    const prodRes = await request(http)
      .post('/productos')
      .send({ nombre: 'Teclado', precio: 19.99, stock: 5, fabricanteId })
      .expect(201);

    const productoId = prodRes.body.id;
    expect(prodRes.body.fabricanteId).toBe(fabricanteId);

    const listRes = await request(http).get('/productos').expect(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBeGreaterThan(0);
    expect(listRes.body[0]).toHaveProperty('fabricante');

    // No se puede borrar fabricante si tiene productos
    await request(http).delete(`/fabricantes/${fabricanteId}`).expect(400);

    // Borrado correcto en cascada lógica (primero producto, luego fabricante)
    await request(http).delete(`/productos/${productoId}`).expect(200);
    await request(http).delete(`/fabricantes/${fabricanteId}`).expect(200);
  });
});
