import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Order } from '../../orders/entities/order.entity';

@Entity('payments')
export class Payment {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order)
  order: Order;

  @ApiProperty({ example: 'ORANGE_MONEY' })
  @Column()
  method: string;

  @ApiProperty({ example: 'PAID', enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] })
  @Column()
  status: string;

  @ApiPropertyOptional({ example: '2026-01-15T10:30:00.000Z' })
  @Column({ nullable: true })
  paidAt: Date;
}
