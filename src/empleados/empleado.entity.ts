import {Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import {Departamento} from "../departamentos/departamento.entity";

@Entity()
export class Empleado{

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({type: "varchar",  length: 9, nullable: false, unique:true})
    nif!: string;

    @Column({type: "varchar",  length: 100, nullable: false})
    nombre!: string;

    @Column({type: "varchar",  length: 100, nullable: false})
    apellido1!: string;

    @Column({type: "varchar",  length: 100, nullable: true})
    apellido2?: string | null;

    @Index()
    @Column({name: "departamento_id", type: 'int', nullable: true, default: null})
    departamentoId?: number | null;

    @ManyToOne(type => Departamento,
        (d) => d.empleados,
        { nullable: true, onDelete: "CASCADE" })
    @JoinColumn({ name: "departamento_id" })
    departamento!: Departamento;

}