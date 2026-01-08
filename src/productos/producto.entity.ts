import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Fabricante } from '../fabricantes/fabricante.entity';

@Entity({ name: 'producto' })
export class Producto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 180 })
  nombre!: string;

  // En SQLite puede mapearse internamente como NUMERIC.
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio!: string;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Index()
  @Column({ name: 'fabricante_id', type: 'int'})
  fabricanteId!: number;

  @ManyToOne(() => Fabricante, (f) => f.productos, {
    nullable: false,
    onDelete: 'RESTRICT'
  })
  @JoinColumn({ name: 'fabricante_id' })
  fabricante!: Fabricante;
}
