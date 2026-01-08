import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {Departamento} from "../departamentos/departamento.entity";
import {Empleado} from "../empleados/empleado.entity";

@Module({
    imports: [TypeOrmModule.forFeature([Empleado, Departamento])],
    controllers: [],
    providers: [],
    exports: []
})
export class EmpleadosModule {}