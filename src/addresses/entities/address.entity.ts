import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Client } from '../../clients/entities/client.entity';

@Entity('addresses')
export class Address {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Client, (client) => client.addresses)
  client: Client;

  @ApiProperty({ example: '123 Rue de la Paix' })
  @Column()
  address: string;

  @ApiProperty({ example: 'Paris' })
  @Column()
  city: string;

  @ApiProperty({ example: 'France' })
  @Column()
  country: string;

  @ApiProperty({ example: '75001' })
  @Column()
  zipCode: string;

  @ApiPropertyOptional({ example: false })
  @Column({ name: 'isdefault', default: false })
  isDefault: boolean;
}
