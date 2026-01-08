import {DataSource} from "typeorm";

export const TestDataSource =  new DataSource({

    //bd
    type: 'postgres',
    host: 'localhost',
    port: 5433,
    username: 'app',
    password: 'app',
    database: 'nest_typeorm_crud_test',

    //Se habilita el logging de consultas
    logging: true,
    dropSchema: false,

    synchronize: false,
    //cuidado con __dirname de node:
    //__dirname = .../test
    migrations: [__dirname + '/migrations/**/*{.js,.ts}'],

    // opcional
    migrationsRun: false,
    migrationsTableName: 'migrations',
    migrationsTransactionMode: 'all'

});