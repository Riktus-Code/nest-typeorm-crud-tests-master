import { MigrationInterface, QueryRunner } from "typeorm";

export class IntegrationEmpleadoDepartamento1767877564722 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
        
            alter sequence departamento_id_seq restart with 8;
            
            INSERT INTO departamento (nombre, presupuesto, gasto) VALUES ('Borrame', 375000, 380000);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
        DELETE FROM departamento WHERE nombre = 'Borrame';
        `);
    }

}
