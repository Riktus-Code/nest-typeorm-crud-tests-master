import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Producto } from '../productos/producto.entity';

@Entity({ name: 'fabricante' })
export class Fabricante {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 150, unique: true })
  nombre!: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  pais?: string;

  @OneToMany(() => Producto, (p) => p.fabricante)
  productos?: Producto[];
}
