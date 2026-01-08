import { MigrationInterface, QueryRunner } from "typeorm";

export class IntegrationEmpleadoDepartamento1767260355666 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            create table departamento
            (
                id          serial
                    constraint "PK_7fd6f336280fd0c7a9318464723"
                        primary key,
                nombre      varchar(255)   not null
                    constraint "UQ_574b538a96151008aa904a8d6f6"
                        unique,
                presupuesto numeric(12, 2) not null,
                gasto       numeric(12, 2) not null
            );

            alter table departamento
                owner to app;

            create table empleado
            (
                id              serial
                    constraint "PK_d15e7688d5ed23e9fdb570b2e5d"
                        primary key,
                nif             varchar(9)   not null
                    constraint "UQ_79d5e96ac6040ef49d96af3289e"
                        unique,
                nombre          varchar(100) not null,
                apellido1       varchar(100) not null,
                apellido2       varchar(100),
                departamento_id integer
                    constraint "FK_bc7723b9a48814a4571aa92edc3"
                        references departamento
                        on delete cascade
            );

            alter table empleado
                owner to app;

            create index "IDX_bc7723b9a48814a4571aa92edc"
                on empleado (departamento_id);



        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            drop table empleado;
            drop table departamento;
            
        `);
    }

}
