import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FabricantesModule } from './fabricantes/fabricantes.module';
import { ProductosModule } from './productos/productos.module';
import {Empleado} from "./empleados/empleado.entity";
import {EmpleadosModule} from "./empleados/empleados.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      // type: 'mysql',
      host: process.env.DB_HOST ?? 'localhost',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      username: process.env.DB_USER ?? 'app',
      password: process.env.DB_PASSWORD ?? 'app',
      database: process.env.DB_NAME ?? 'nest_typeorm_crud',
      //for type: 'mysql'
      // charset: 'utf8mb4',
      autoLoadEntities: true,
      synchronize: (process.env.DB_SYNCHRONIZE ?? 'true') === 'true',
      logging: (process.env.DB_LOGGING ?? 'false') === 'true',
      // Útil para tests de integración/e2e: recrea el esquema desde cero.
      dropSchema: (process.env.DB_DROP_SCHEMA ?? 'false') === 'true'
    }),
    FabricantesModule,
    ProductosModule,
    EmpleadosModule,

  ]
})
export class AppModule {}
