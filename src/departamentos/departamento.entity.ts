import {Column, Entity, OneToMany, PrimaryGeneratedColumn} from "typeorm";
import {Empleado} from "../empleados/empleado.entity";

@Entity()
export class Departamento {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("varchar", {length: 255, unique: true} )
    nombre!:string

    @Column({ type: 'numeric', precision: 12, scale: 2 })
    presupuesto!: string;


    @Column({ type: 'numeric', precision: 12, scale: 2 })
    gasto!: string;

    @OneToMany(()=> Empleado, (e) => e.departamento)
    empleados!:Empleado[];

}