import { Test, TestingModule } from "@nestjs/testing";
import { TypeOrmModule, getRepositoryToken } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Repository } from "typeorm";

import { ProductosService } from "../../src/productos/productos.service";
import { Producto } from "../../src/productos/producto.entity";
import { Fabricante } from "../../src/fabricantes/fabricante.entity";

describe("ProductosService (integration, postgres real)", () => {
    let moduleRef: TestingModule;

    let service: ProductosService;
    let productoRepo: Repository<Producto>;
    let fabricanteRepo: Repository<Fabricante>;

    beforeAll(async () => {
        moduleRef = await Test.createTestingModule({
            imports: [
                // Carga variables para test primero, y si no existen cae a .env
                await ConfigModule.forRoot({
                    isGlobal: true,
                    envFilePath: [".env.test", ".env"],
                }),

                // Conecta a bd con la config del proyecto (pero apuntando a DB_NAME de .env.test)
                TypeOrmModule.forRootAsync({
                    imports: [ConfigModule],
                    inject: [ConfigService],
                    useFactory: (cfg: ConfigService) => ({
                        type: "postgres",
                        host: cfg.get<string>("DB_HOST"),
                        port: parseInt(cfg.get<string>("DB_PORT") ?? "5433", 10),
                        username: cfg.get<string>("DB_USER"),
                        password: cfg.get<string>("DB_PASSWORD"),
                        database: cfg.get<string>("DB_NAME"),

                        // Solo las entidades necesarias para estos tests
                        entities: [Fabricante, Producto],

                        // Para integración suele venir bien:
                        synchronize: true,
                        dropSchema: true, // deja la BD limpia al arrancar ESTE módulo de test

                        logging: true,
                    }),
                }),

                // Repositorios que necesita el service
                TypeOrmModule.forFeature([Fabricante, Producto]),
            ],
            providers: [ProductosService],
        }).compile();

        service = moduleRef.get(ProductosService);
        productoRepo = moduleRef.get(getRepositoryToken(Producto));
        fabricanteRepo = moduleRef.get(getRepositoryToken(Fabricante));
    }, 30*1000);

    beforeEach(async () => {
        //No haria falta dado que tenemos un dropSchema: true en la config. de TypeOrm
        await productoRepo.query(`TRUNCATE TABLE "producto" RESTART IDENTITY CASCADE`);
        await productoRepo.query(`TRUNCATE TABLE "fabricante" RESTART IDENTITY CASCADE`);
    });


    afterAll(async () => {
        await moduleRef.close(); // cierra conexión TypeORM
    });

    it("crea un producto asociado a un fabricante existente", async () => {
        const fabricante = await fabricanteRepo.save(
            fabricanteRepo.create({ nombre: "ACME", pais: "ES" }),
        );

        const creado = await service.create({
            nombre: "Teclado",
            precio: 19.99, // si usas DECIMAL como string
            stock: 10,
            fabricanteId: fabricante.id,
        });

        expect(creado.id).toBeDefined();
        expect(creado.fabricanteId).toBe(fabricante.id);
    }, 30*1000);

    it("lanza error si fabricanteId no existe", async () => {
        await expect(
            service.create({
                nombre: "Mouse",
                precio: 9.99,
                stock: 5,
                fabricanteId: 999999,
            }),
        ).rejects.toThrow();
    });



});
