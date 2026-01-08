import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {Fabricante} from "../fabricantes/fabricante.entity";
import {Producto} from "../productos/producto.entity";
import {FabricantesController} from "../fabricantes/fabricantes.controller";
import {FabricantesService} from "../fabricantes/fabricantes.service";
import {Empleado} from "./empleado.entity";
import {Departamento} from "../departamentos/departamento.entity";

@Module({
    imports: [TypeOrmModule.forFeature([Empleado, Departamento])],
    controllers: [],
    providers: [],
    exports: []
})
export class EmpleadosModule {}