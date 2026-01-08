import { Test, TestingModule } from "@nestjs/testing";
import {TypeOrmModule, getRepositoryToken, getDataSourceToken} from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import {
    And,
    Between,
    DataSource, Equal, In, IsNull,
    LessThanOrEqual,
    MoreThanOrEqual,
    Not, Or,
    Repository
} from "typeorm";
import {Empleado} from "../../src/empleados/empleado.entity";
import {Departamento} from "../../src/departamentos/departamento.entity";




describe("Empleado Departamento (integration, postgres real)", () => {
    let moduleRef: TestingModule;
    let datasource: DataSource;
    //let service: EmpleadosService;
    let empleadoRepo: Repository<Empleado>;
    let departamentoRepo: Repository<Departamento>;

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
                        entities: [Departamento, Empleado],

                        // Para integración suele venir bien:
                        synchronize: true,
                        dropSchema: false, // deja la BD limpia al arrancar ESTE módulo de test

                        logging: true,
                    }),
                }),
                // Repositorios que necesita el service
                TypeOrmModule.forFeature([Empleado, Departamento]),
            ],
            providers: [],
        }).compile();

        datasource = moduleRef.get(getDataSourceToken());

        //service = moduleRef.get(EmpleadosService);
        empleadoRepo = moduleRef.get(getRepositoryToken(Empleado));
        departamentoRepo = moduleRef.get(getRepositoryToken(Departamento));
    }, 30*1000);

    // beforeEach(async () => {
    //     //No haria si tenemos un dropSchema: true en la config. de TypeOrm
    //     await empleadoRepo.query(`TRUNCATE TABLE "empleado" RESTART IDENTITY CASCADE`);
    //     await empleadoRepo.query(`TRUNCATE TABLE "departamento" RESTART IDENTITY CASCADE`);
    // });


    afterAll(async () => {
        await moduleRef.close(); // cierra conexión TypeORM
    });

    it("crea un empleado asociado a un departamento existente", async () => {
        const departamento = await departamentoRepo.save(
            departamentoRepo.create({ nombre: "Informática" }),
        );

        const empleado = empleadoRepo.create({nombre: "José",
            apellido1: "Martín",
            apellido2: "Tejero",
            nif: "74862213X",
            departamentoId: departamento.id});

        const creado = await empleadoRepo.save(empleado);

        expect(creado.id).toBeDefined();
        expect(creado.departamentoId).toBe(departamento.id);
    }, 30*1000);

    //     Consultas sobre una tabla
//     =========================
// Lista el primer apellido de todos los empleados.
//
    it("Lista el primer apellido de todos los empleados.", async () => {

        const empleados = await empleadoRepo
            .createQueryBuilder("user")
            .select("apellido1")
            .getRawMany();

        expect(empleados).toHaveLength(13);
        console.log(empleados);

    });


// Lista el primer apellido de los empleados eliminando los apellidos que estén repetidos.
//
    it("Lista el primer apellido de los empleados eliminando los apellidos que estén repetidos.", async () => {

        const array = await empleadoRepo
            .createQueryBuilder()
            .select("apellido1")
            .getRawMany();

        const apellidos: string[] = array.map( (obj: {apellido1: string}) => obj.apellido1);
        //const apellidos = array.map( e => e.apellido1);
        expect(apellidos).toHaveLength(13);
        console.log(apellidos);

    });

// Lista todas las columnas de la tabla empleado.
//
    it("Lista el primer apellido de los empleados eliminando los apellidos que estén repetidos.", async () => {

        const empleados = await empleadoRepo
            .createQueryBuilder()
            .select("apellido1")
            .distinct()
            .getRawMany<{apellido1: string}>();

        expect(empleados).toHaveLength(11);
        console.log(empleados);

    });


// Lista el nombre y los apellidos de todos los empleados.
//

    it("Lista el nombre y los apellidos de todos los empleados.", async () => {

        const empleados = await empleadoRepo
            .createQueryBuilder()
            .select(["nombre", "apellido1"])
            .getRawMany<{ nombre: string, apellido1: string}>();

        expect(empleados).toHaveLength(13);
        console.log(empleados);

    });

// Lista el identificador de los departamentos de los empleados que aparecen en la tabla empleado.
//
    it("Lista el identificador de los departamentos de los empleados que aparecen en la tabla empleado.", async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("departamento_id")
            .getRawMany<{ departamento_id: number}>();

        expect(lista).toHaveLength(13);
        console.log(lista);

    });
// Lista el identificador de los departamentos de los empleados que aparecen en la tabla empleado, eliminando los identificadores que aparecen repetidos.
//
    it(`Lista el identificador de los departamentos de los empleados que aparecen en la tabla empleado, 
    eliminando los identificadores que aparecen repetidos.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("departamento_id")
            .distinct()
            //.orderBy("departamento_id", "ASC" ,"NULLS FIRST")
            .getRawMany<{ departamento_id: number}>();

        expect(lista).toHaveLength(6);
        console.log(lista);

    });
// Lista el nombre y apellidos de los empleados en una única columna.
//
    it(`Lista el identificador de los departamentos de los empleados que aparecen en la tabla empleado, 
    eliminando los identificadores que aparecen repetidos.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("departamento_id")
            .distinct()
            //.orderBy("departamento_id", "ASC" ,"NULLS FIRST")
            .getRawMany<{ departamento_id: number}>();

        expect(lista).toHaveLength(6);
        console.log(lista);

    });

// Lista el nombre y apellidos de los empleados en una única columna, convirtiendo todos los caracteres en mayúscula.
//
    it(`Lista el nombre y apellidos de los empleados en una única columna,
    convirtiendo todos los caracteres en mayúscula.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("UPPER( CONCAT(nombre, ' ', apellido1, ' ', apellido2) )", "nombre_completo")
            .distinct()
            //.orderBy("departamento_id", "ASC" ,"NULLS FIRST")
            .getRawMany<{ nombre_completo: string}>();

        expect(lista).toHaveLength(13);
        console.log(lista);

    });

// Lista el nombre y apellidos de los empleados en una única columna, convirtiendo todos los caracteres en minúscula.
//
    it(`Lista el nombre y apellidos de los empleados en una única columna,
    convirtiendo todos los caracteres en minúscula.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("LOWER( CONCAT(nombre, ' ', apellido1, ' ', apellido2) )", "nombre_completo")
            .distinct()
            //.orderBy("departamento_id", "ASC" ,"NULLS FIRST")
            .getRawMany<{ nombre_completo: string}>();

        expect(lista).toHaveLength(13);
        console.log(lista);

    });
// Lista el identificador de los empleados junto al nif, pero el nif deberá aparecer en dos columnas, una mostrará únicamente los dígitos del nif y la otra la letra.
//
    it(`Lista el identificador de los empleados junto al nif, pero el nif deberá aparecer en dos columnas,
    una mostrará únicamente los dígitos del nif y la otra la letra.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select("nombre")
            .addSelect( "SUBSTR(nif, 1, 8)", "dni" )
            .addSelect( "SUBSTR(nif, 9, 1)", "letra" )
            .getRawMany<{ nombre: string, dni: number, letra: string}>();

        expect(lista).toHaveLength(13);
        console.log(lista);

    });
    
// Lista el nombre de cada departamento y el valor del presupuesto actual del que dispone. Para calcular este dato tendrá que restar al valor del presupuesto inicial (columna presupuesto) los gastos que se han generado (columna gastos). Tenga en cuenta que en algunos casos pueden existir valores negativos. Utilice un alias apropiado para la nueva columna columna que está calculando.
//
    it(`Lista el nombre de cada departamento y el valor del presupuesto actual del que dispone.
    Para calcular este dato tendrá que restar al valor del presupuesto inicial (columna presupuesto) 
    los gastos que se han generado (columna gastos). Tenga en cuenta que en algunos casos pueden existir valores negativos. 
    Utilice un alias apropiado para la nueva columna columna que está calculando.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select("nombre")
            .addSelect( "presupuesto -gasto", "presupuestoDisponible" )
            .getRawMany<{ nombre: string, presupuestoDisponible: string}>();

        expect(lista).toHaveLength(7);
        console.log(lista);

    });


// Lista el nombre de los departamentos y el valor del presupuesto actual ordenado de forma ascendente.
//
    it(`Lista el nombre de los departamentos y el valor 
    del presupuesto actual ordenado de forma ascendente.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select("nombre")
            .addSelect( "presupuesto -gasto", "presupuestodisponible" )
            .orderBy("presupuestoDisponible","ASC")
            .getRawMany<{ nombre: string, presupuestodisponible: string}>();

        expect(lista).toHaveLength(7);
        console.log(lista);

    });
    
// Lista el nombre de todos los departamentos ordenados de forma ascendente.
//

    it("Lista el nombre de todos los departamentos ordenados de forma ascendente.", async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select("nombre")
            .orderBy("nombre","ASC")
            .getRawMany<{ nombre: string}>();

        expect(lista).toHaveLength(7);
        console.log(lista);

    });

// Lista el nombre de todos los departamentos ordenados de forma descendente.
//
    it("Lista el nombre de todos los departamentos ordenados de forma descendente.", async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select("nombre")
            .orderBy("nombre","DESC")
            .getRawMany<{ nombre: string}>();

        expect(lista).toHaveLength(7);
        console.log(lista);

    });

// Lista los apellidos y el nombre de todos los empleados, ordenados de forma alfabética tendiendo en cuenta en primer lugar sus apellidos y luego su nombre.
//
    it(`Lista los apellidos y el nombre de todos los empleados, 
    ordenados de forma alfabética tendiendo en cuenta en primer lugar sus apellidos y luego su nombre.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .select(["apellido1", "apellido2", "nombre"])
            .orderBy("apellido1","ASC")
            .addOrderBy("apellido2","ASC")
            .addOrderBy("nombre","ASC")
            .getRawMany<{ nombre: string}>();

        expect(lista).toHaveLength(13);
        console.log(lista);

    });

// Devuelve una lista con el nombre y el presupuesto, de los 3 departamentos que tienen mayor presupuesto.
//
    it("Devuelve una lista con el nombre y el presupuesto, de los 3 departamentos que tienen mayor presupuesto.", async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "presupuesto"])
            .orderBy("presupuesto","DESC")
            .limit(3)
            .getRawMany();

        expect(lista).toHaveLength(3);
        console.log(lista);

    });
// Devuelve una lista con el nombre y el presupuesto, de los 3 departamentos que tienen menor presupuesto.
//
    it(`Devuelve una lista con el nombre y el presupuesto, 
    de los 3 departamentos que tienen menor presupuesto.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "presupuesto"])
            .orderBy("presupuesto","ASC")
            .limit(3)
            .getRawMany();

        expect(lista).toHaveLength(3);
        console.log(lista);

    });
// Devuelve una lista con el nombre y el gasto, de los 2 departamentos que tienen mayor gasto.
//

    it(`Devuelve una lista con el nombre y el gasto, 
    de los 2 departamentos que tienen mayor gasto.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "gasto"])
            .orderBy("gasto","DESC")
            .limit(2)
            .getRawMany();

        expect(lista).toHaveLength(2);
        console.log(lista);

    });

// Devuelve una lista con el nombre y el gasto, de los 2 departamentos que tienen menor gasto.
//

    it(`Devuelve una lista con el nombre y el gasto, 
    de los 2 departamentos que tienen menor gasto.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "gasto"])
            .orderBy("gasto","ASC")
            .limit(2)
            .getRawMany();

        expect(lista).toHaveLength(2);
        console.log(lista);

    });
// Devuelve una lista con 5 filas a partir de la tercera fila de la tabla empleado. La tercera fila se debe incluir en la respuesta. La respuesta debe incluir todas las columnas de la tabla empleado.
//
    it(`Devuelve una lista con 5 filas a partir de la tercera fila de la tabla empleado. 
    La tercera fila se debe incluir en la respuesta. 
    La respuesta debe incluir todas las columnas de la tabla empleado.`, async () => {

        const lista = await empleadoRepo
            .createQueryBuilder()
            .skip(2)
            .limit(5)
            .getMany()

        expect(lista).toHaveLength(5);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos y el presupuesto, de aquellos que tienen un presupuesto mayor o igual a 150000 euros.
//
    it(`Devuelve una lista con el nombre de los departamentos y el presupuesto, 
    de aquellos que tienen un presupuesto mayor o igual a 150000 euros.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "presupuesto"])
            //.where("presupuesto >= :presupuesto", {presupuesto:150000})
            .where("presupuesto >= 150000")
            .getRawMany()

        expect(lista).toHaveLength(3);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos y el gasto, de aquellos que tienen menos de 5000 euros de gastos.
//
    it(`Devuelve una lista con el nombre de los departamentos y el gasto, 
    de aquellos que tienen menos de 5000 euros de gastos.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "gasto"])
            //.where("gasto < :gasto", {gasto: 5000})
            .where("gasto < 5000")
            .getRawMany()

        expect(lista).toHaveLength(3);
        console.log(lista);

    });
// Devuelve una lista con el nombre de los departamentos y el presupuesto, de aquellos que tienen un presupuesto entre 100000 y 200000 euros. Sin utilizar el operador BETWEEN.
//
    it(`Devuelve una lista con el nombre de los departamentos y el gasto
    , de aquellos que tienen menos de 5000 euros de gastos.`, async () => {

        const lista = await departamentoRepo
            .createQueryBuilder()
            .select(["nombre", "presupuesto"])
            //.where("presupuesto >= :presuInf AND presupuesto <= :presuSup", {presuInf: 100000, presuSup: 200000})
            .where("presupuesto >= 100000 ")
            .andWhere("presupuesto <= 200000")
            .getRawMany()

        expect(lista).toHaveLength(3);
        console.log(lista);

    });
// Devuelve una lista con el nombre de los departamentos que no tienen un presupuesto entre 100000 y 200000 euros. Sin utilizar el operador BETWEEN.
//
    it(`Devuelve una lista con el nombre de los departamentos 
    que no tienen un presupuesto entre 100000 y 200000 euros. Sin utilizar el operador BETWEEN.`, async () => {

        const presuInf = "100000";
        const presuSup = "200000";

        const lista = (
                                await departamentoRepo
                                    .find({select: ["nombre"],
                                            where: { presupuesto: Not(And(MoreThanOrEqual(presuInf)
                                                                    , LessThanOrEqual(presuSup)))
                                                    }
                                            })
                            ).map(d => d.nombre)

        expect(lista).toHaveLength(4);
        console.log(lista);

    });
// Devuelve una lista con el nombre de los departamentos que tienen un presupuesto entre 100000 y 200000 euros. Utilizando el operador BETWEEN.
//
    it(`Devuelve una lista con el nombre de los departamentos 
    que tienen un presupuesto entre 100000 y 200000 euros. Utilizando el operador BETWEEN.`, async () => {

        const presuInf = "100000";
        const presuSup = "200000";

        const lista = (
            await departamentoRepo
                .find({select: ["nombre"],
                    where: { presupuesto: Between(presuInf, presuSup)
                    }
                })
        ).map(d => d.nombre)

        expect(lista).toHaveLength(3);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos que no tienen un presupuesto entre 100000 y 200000 euros. Utilizando el operador BETWEEN.
//
    it(`Devuelve una lista con el nombre de los departamentos 
    que no tienen un presupuesto entre 100000 y 200000 euros. Utilizando el operador BETWEEN.`, async () => {

        const presuInf = "100000";
        const presuSup = "200000";

        const lista = (
            await departamentoRepo
                .find({select: ["nombre"],
                    where: { presupuesto: Not(Between(presuInf, presuSup))
                    }
                })
        ).map(d => d.nombre)

        expect(lista).toHaveLength(4);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos, gastos y presupuesto, de aquellos departamentos donde los gastos sean mayores que el presupuesto del que disponen.
//
    it(`Devuelve una lista con el nombre de los departamentos, gastos y presupuesto, 
    de aquellos departamentos donde los gastos sean mayores que el presupuesto del que disponen.`, async () => {

        const lista = await datasource.sql`SELECT D.* from departamento D where D.gasto > D.presupuesto`
        expect(lista).toHaveLength(2);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos, gastos y presupuesto, de aquellos departamentos donde los gastos sean menores que el presupuesto del que disponen.
//
    it(`Devuelve una lista con el nombre de los departamentos, gastos y presupuesto, 
    de aquellos departamentos donde los gastos sean menores que el presupuesto del que disponen.`, async () => {

        const lista = await datasource.query("SELECT D.* from departamento D where D.gasto < D.presupuesto");
        expect(lista).toHaveLength(4);
        console.log(lista);

    });

// Devuelve una lista con el nombre de los departamentos, gastos y presupuesto, de aquellos departamentos donde los gastos sean iguales al presupuesto del que disponen.
//

    it(`Devuelve una lista con el nombre de los departamentos, gastos y presupuesto
    , de aquellos departamentos donde los gastos sean menores que el presupuesto del que disponen.`, async () => {

        const lista = await datasource.query("SELECT D.* from departamento D where D.gasto < D.presupuesto");
        expect(lista).toHaveLength(4);
        console.log(lista);

    });


// Lista todos los datos de los empleados cuyo segundo apellido sea NULL.
    it(`Lista todos los datos de los empleados cuyo segundo apellido sea NULL.`, async () => {

        const lista = await empleadoRepo.find({
            where: {apellido2: IsNull()}
        });

        expect(lista).toHaveLength(2);
        console.log(lista);

    });
//

// Lista todos los datos de los empleados cuyo segundo apellido no sea NULL.
//
    it(`Lista todos los datos de los empleados cuyo segundo apellido sea NULL.`, async () => {

        const lista = await empleadoRepo.createQueryBuilder()
                            .where("apellido2 IS NULL")
                            .getMany();


        expect(lista).toHaveLength(2);
        console.log(lista);

    });
// Lista todos los datos de los empleados cuyo segundo apellido sea López.
//
    it(`Lista todos los datos de los empleados cuyo segundo apellido sea López.`, async () => {

        const lista = await empleadoRepo.find({
            where: {apellido2: Equal('López')}
        });

        expect(lista).toHaveLength(1);
        console.log(lista);

    });

// Lista todos los datos de los empleados cuyo segundo apellido sea Díaz o Moreno. Sin utilizar el operador IN.
//
    it(`Lista todos los datos de los empleados cuyo segundo apellido sea López.`, async () => {

        const lista = await empleadoRepo.find({
            where: {apellido2: Or(Equal('Díaz'), Equal('Moreno'))}
        });

        expect(lista).toHaveLength(2);
        console.log(lista);

    });

// Lista todos los datos de los empleados cuyo segundo apellido sea Díaz o Moreno. Utilizando el operador IN.
//

    it(`Lista todos los datos de los empleados cuyo segundo apellido sea Díaz o Moreno. Utilizando el operador IN.`, async () => {

        const lista = await empleadoRepo.find({
            where: {apellido2: In(['Díaz','Moreno'])}
        });

        expect(lista).toHaveLength(2);
        console.log(lista);

    });


// Lista los nombres, apellidos y nif de los empleados que trabajan en el departamento 3.
//
    it(`Lista los nombres, apellidos y nif de los empleados que trabajan en el departamento 3.`, async () => {

        const lista = await datasource.sql`SELECT nombre, apellido1, apellido2, nif FROM empleado WHERE departamento_id = 3`

        expect(lista).toHaveLength(2);

        console.log(lista);

    });

// Lista los nombres, apellidos y nif de los empleados que trabajan en los departamentos 2, 4 o 5.
//

    it(`Lista los nombres, apellidos y nif de los empleados que trabajan en los departamentos 2, 4 o 5.`, async () => {

        const lista = await empleadoRepo.find({
            select: ['nombre', "apellido1", "apellido2", "nif"],
            where: {departamentoId: Or(Equal(2), Equal(4), Equal(5))}
        })

        expect(lista).toHaveLength(6);

        console.log(lista);

    });

// Consultas multitabla (Composición interna)
// ==========================================
//
//
// Devuelve un listado con los empleados y los datos de los departamentos donde trabaja cada uno.
//
    it(`Devuelve un listado con los empleados y los datos de los departamentos donde trabaja cada uno.`, async () => {

        const lista = await empleadoRepo.find({
            relations: { departamento: true}
        })

        expect(lista).toHaveLength(13);

        console.log(lista);

    });

// Devuelve un listado con los empleados y los datos de los departamentos donde trabaja cada uno. Ordena el resultado, en primer lugar por el nombre del departamento (en orden alfabético) y en segundo lugar por los apellidos y el nombre de los empleados.
//
    it(`Devuelve un listado con los empleados y los datos de los departamentos donde trabaja cada uno. Ordena el resultado, 
    en primer lugar por el nombre del departamento (en orden alfabético) y 
    en segundo lugar por los apellidos y el nombre de los empleados.`, async () => {

        const lista = await empleadoRepo.find({
            order: {
                departamento: { nombre: "ASC"},
                apellido1: "ASC",
                apellido2: "ASC",
                nombre: "ASC",
            },
            relations: { departamento: true }
        })

        expect(lista).toHaveLength(13);

        console.log(lista);

    });

// Devuelve un listado con el identificador y el nombre del departamento, solamente de aquellos departamentos que tienen empleados.
//
    it(`Devuelve un listado con el identificador y el nombre del departamento, 
    solamente de aquellos departamentos que tienen empleados.`, async () => {

        const lista = (
                await departamentoRepo.find({
                            where: {
                                empleados: {
                                    id: Not(IsNull())
                                    }
                                },
                            relations: { empleados: true }
                            })
            ).map(d=> {
                return { id: d.id,
                        nombre: d.nombre };
            });

        expect(lista).toHaveLength(5);

        console.log(lista);

    });

    it(`Por Empleado --> Devuelve un listado con el identificador y el nombre del departamento, 
    solamente de aquellos departamentos que tienen empleados.`, async () => {

        const lista = (
            await empleadoRepo.find({
                select: { departamento: true},
                relations: { departamento: true }
            })
        ).map(e => e.departamento);

        console.log(lista);

        //Implementacion de distinct sobre array de objetos, cuidado con los nulls
        const listaDistinct = lista.filter( (d, index) => d != null && lista.findIndex( dAux => dAux != null && dAux.id === d.id) === index );

        expect(listaDistinct).toHaveLength(5);

        console.log(listaDistinct);

    });
// Devuelve un listado con el identificador, el nombre del departamento y el valor del presupuesto actual del que dispone, solamente de aquellos departamentos que tienen empleados. El valor del presupuesto actual lo puede calcular restando al valor del presupuesto inicial (columna presupuesto) el valor de los gastos que ha generado (columna gastos).
//

    it(`Devuelve un listado con el identificador, el nombre del departamento y el valor del presupuesto actual 
    del que dispone, solamente de aquellos departamentos que tienen empleados. 
    El valor del presupuesto actual lo puede calcular restando al valor del presupuesto inicial (columna presupuesto) 
    el valor de los gastos que ha generado (columna gastos).`, async () => {

        const lista = await departamentoRepo.createQueryBuilder("D")
                                                            .select("D.id, D.nombre, (presupuesto -gasto) as actual")
                                                            .distinct()
                                                            .leftJoin("D.empleados", "E")
                                                            .where("E.id IS NOT NULL")
                                                            .getRawMany();


        expect(lista).toHaveLength(5);

        console.log(lista);

    });

// Devuelve el nombre del departamento donde trabaja el empleado que tiene el nif 38382980M.
//
    it(`Devuelve el nombre del departamento donde trabaja el empleado que tiene el nif 38382980M.`, async () => {

        const dept = (
                        await departamentoRepo.createQueryBuilder("D")
                        .select("D.nombre")
                        .distinct()
                        .innerJoin("D.empleados", "E")
                        .where("E.nif = '38382980M'")
                        .getRawOne()
            ).D_nombre;


        expect(dept).toBe('Desarrollo');

        console.log(dept);

    });
// Devuelve el nombre del departamento donde trabaja el empleado Pepe Ruiz Santana.
//

    it(`Devuelve el nombre del departamento donde trabaja el empleado Pepe Ruiz Santana.`, async () => {

        const dept =
            (
                await departamentoRepo.findOne({
                    where: { empleados: {
                            nombre: "Pepe",
                            apellido1: "Ruiz",
                            apellido2: "Santana",
                        }
                    },
                    relations: { empleados: true}
                })
            )?.nombre;

        expect(dept).toBe('Recursos Humanos');

        console.log(dept);

    });

// Devuelve un listado con los datos de los empleados que trabajan en el departamento de I+D. Ordena el resultado alfabéticamente.
//
    it(`Devuelve un listado con los datos de los empleados que trabajan en el departamento de I+D. 
    Ordena el resultado alfabéticamente.`, async () => {

        const empsID =
            (
                await departamentoRepo.findOne({
                    where: { nombre: 'I+D'},
                    relations: { empleados: {
                            departamento: true
                        }
                    }
                })
            )?.empleados;

        expect(empsID).toHaveLength(2);

        console.log(empsID);

    });

// Devuelve un listado con los datos de los empleados que trabajan en el departamento de Sistemas, Contabilidad o I+D. Ordena el resultado alfabéticamente.
//
    it(`Devuelve un listado con los datos de los empleados que trabajan en el departamento de I+D. 
    Ordena el resultado alfabéticamente.`, async () => {

        const empsID =
            (
                await departamentoRepo.findOne({
                    where: { nombre: 'I+D'},
                    order: { empleados: { nombre: "ASC", apellido1: "ASC", apellido2: "ASC" } },
                    relations: { empleados: {
                            departamento: true
                        }
                    }
                })
            )?.empleados;

        expect(empsID).toHaveLength(2);

        console.log(empsID);

    });

// Devuelve una lista con el nombre de los empleados que tienen los departamentos que no tienen un presupuesto entre 100000 y 200000 euros.
//
    it(`Devuelve una lista con el nombre de los empleados que tienen los 
    departamentos que no tienen un presupuesto entre 100000 y 200000 euros.`, async () => {

        const emps =
            (
                await departamentoRepo.find({
                    where: { presupuesto: Between('10000', '200000')},
                    relations: { empleados: {
                            departamento: true
                        }
                    }
                })
            ).flatMap(d => d.empleados).map( e => e.nombre + " " + e.apellido1 + " " + (e.apellido2 ?? ''));

        expect(emps).toHaveLength(7);

        console.log(emps);

    });

// Devuelve un listado con el nombre de los departamentos donde existe algún empleado cuyo segundo apellido sea NULL. Tenga en cuenta que no debe mostrar nombres de departamentos que estén repetidos.
//
// Consultas multitabla (Composición externa)
// ==========================================
// Resuelva todas las consultas utilizando las cláusulas LEFT JOIN y RIGHT JOIN.
//
// Devuelve un listado con todos los empleados junto con los datos de los departamentos donde trabajan. Este listado también debe incluir los empleados que no tienen ningún departamento asociado.
//
// Devuelve un listado donde sólo aparezcan aquellos empleados que no tienen ningún departamento asociado.
//
// Devuelve un listado donde sólo aparezcan aquellos departamentos que no tienen ningún empleado asociado.
//
// Devuelve un listado con todos los empleados junto con los datos de los departamentos donde trabajan. El listado debe incluir los empleados que no tienen ningún departamento asociado y los departamentos que no tienen ningún empleado asociado. Ordene el listado alfabéticamente por el nombre del departamento.
//
// Devuelve un listado con los empleados que no tienen ningún departamento asociado y los departamentos que no tienen ningún empleado asociado. Ordene el listado alfabéticamente por el nombre del departamento.
//
// Consultas resumen
// =================
//
// Calcula la suma del presupuesto de todos los departamentos.
//
// Calcula la media del presupuesto de todos los departamentos.
//
// Calcula el valor mínimo del presupuesto de todos los departamentos.
//
// Calcula el nombre del departamento y el presupuesto que tiene asignado, del departamento con menor presupuesto.
//
// Calcula el valor máximo del presupuesto de todos los departamentos.
//
// Calcula el nombre del departamento y el presupuesto que tiene asignado, del departamento con mayor presupuesto.
//
// Calcula el número total de empleados que hay en la tabla empleado.
//
// Calcula el número de empleados que no tienen NULL en su segundo apellido.
//
// Calcula el número de empleados que hay en cada departamento. Tienes que devolver dos columnas, una con el nombre del departamento y otra con el número de empleados que tiene asignados.
//
// Calcula el nombre de los departamentos que tienen más de 2 empleados. El resultado debe tener dos columnas, una con el nombre del departamento y otra con el número de empleados que tiene asignados.
//
// Calcula el número de empleados que trabajan en cada uno de los departamentos. El resultado de esta consulta también tiene que incluir aquellos departamentos que no tienen ningún empleado asociado.
//
// Calcula el número de empleados que trabajan en cada unos de los departamentos que tienen un presupuesto mayor a 200000 euros.
//
// Subconsultas
// Con operadores básicos de comparación
// =====================================
// Devuelve un listado con todos los empleados que tiene el departamento de Sistemas. (Sin utilizar INNER JOIN).
//
// Devuelve el nombre del departamento con mayor presupuesto y la cantidad que tiene asignada.
//
// Devuelve el nombre del departamento con menor presupuesto y la cantidad que tiene asignada.
//
// Subconsultas con ALL y ANY
// ==========================
//
// Devuelve el nombre del departamento con mayor presupuesto y la cantidad que tiene asignada. Sin hacer uso de MAX, ORDER BY ni LIMIT.
//
// Devuelve el nombre del departamento con menor presupuesto y la cantidad que tiene asignada. Sin hacer uso de MIN, ORDER BY ni LIMIT.
//
// Devuelve los nombres de los departamentos que tienen empleados asociados. (Utilizando ALL o ANY).
//
// Devuelve los nombres de los departamentos que no tienen empleados asociados. (Utilizando ALL o ANY).
//
// Subconsultas con IN y NOT IN
// ============================
//
// Devuelve los nombres de los departamentos que tienen empleados asociados. (Utilizando IN o NOT IN).
//
// Devuelve los nombres de los departamentos que no tienen empleados asociados. (Utilizando IN o NOT IN).
//
// Subconsultas con EXISTS y NOT EXISTS
// ====================================
//
// Devuelve los nombres de los departamentos que tienen empleados asociados. (Utilizando EXISTS o NOT EXISTS).
//
// Devuelve los nombres de los departamentos que tienen empleados asociados. (Utilizando EXISTS o NOT EXISTS).



});
