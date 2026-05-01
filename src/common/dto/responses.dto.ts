import { ApiProperty } from '@nestjs/swagger';

export class ShopResponseDto {
  @ApiProperty({ example: 1, description: 'Shop ID' })
  id: number;

  @ApiProperty({ example: 'My Shop', description: 'Shop name' })
  name: string;

  @ApiProperty({ example: 'A great shop', description: 'Shop description' })
  description?: string;

  @ApiProperty({
    example: 'https://example.com/logo.png',
    description: 'Shop logo URL',
  })
  logo?: string;

  @ApiProperty({ example: true, description: 'Is shop active' })
  isActive: boolean;

  @ApiProperty({
    example: '2026-01-01T00:00:00Z',
    description: 'Creation date',
  })
  createdAt: Date;

  @ApiProperty({ example: '2026-01-15T00:00:00Z', description: 'Last update' })
  updatedAt?: Date;

  @ApiProperty({ example: 1, description: 'Owner user ID' })
  userId?: number;
}

export class ProductResponseDto {
  @ApiProperty({ example: 1, description: 'Product ID' })
  id: number;

  @ApiProperty({ example: 'Laptop Dell', description: 'Product name' })
  name: string;

  @ApiProperty({
    example: 'High performance laptop',
    description: 'Product description',
  })
  description?: string;

  @ApiProperty({ example: 999.99, description: 'Product price' })
  price: number;

  @ApiProperty({ example: 10, description: 'Stock quantity' })
  stock: number;

  @ApiProperty({ example: true, description: 'Is product active' })
  isActive: boolean;

  @ApiProperty({ example: 1, description: 'Shop ID' })
  shopId: number;
}

export class OrderResponseDto {
  @ApiProperty({ example: 1, description: 'Order ID' })
  id: number;

  @ApiProperty({ example: 'PENDING', description: 'Order status' })
  status: string;

  @ApiProperty({ example: 1999.99, description: 'Total amount' })
  total: number;

  @ApiProperty({ example: 1, description: 'Client ID' })
  clientId: number;

  @ApiProperty({
    example: '2026-01-15T00:00:00Z',
    description: 'Creation date',
  })
  createdAt: Date;
}

export class UserResponseDto {
  @ApiProperty({ example: 1, description: 'User ID' })
  id: number;

  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  email: string;

  @ApiProperty({
    example: 'MERCHANT',
    description: 'User role',
    enum: ['ADMIN', 'MERCHANT', 'CLIENT'],
  })
  role: string;

  @ApiProperty({ example: true, description: 'Is user active' })
  isActive: boolean;

  @ApiProperty({
    example: '2026-01-01T00:00:00Z',
    description: 'Creation date',
  })
  createdAt: Date;
}

export class ClientResponseDto {
  @ApiProperty({ example: 1, description: 'Client ID' })
  id: number;

  @ApiProperty({ example: 'John', description: 'First name' })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  lastName: string;

  @ApiProperty({ example: '+33612345678', description: 'Phone number' })
  phone: string;

  @ApiProperty({ example: 1, description: 'User ID' })
  userId: number;

  @ApiProperty({ type: Array, description: 'Client addresses' })
  addresses?: any[];
}

export class PaymentResponseDto {
  @ApiProperty({ example: 1, description: 'Payment ID' })
  id: number;

  @ApiProperty({ example: 1, description: 'Order ID' })
  orderId: number;

  @ApiProperty({ example: 1999.99, description: 'Payment amount' })
  amount: number;

  @ApiProperty({ example: 'STRIPE', description: 'Payment method' })
  paymentMethod: string;

  @ApiProperty({ example: 'COMPLETED', description: 'Payment status' })
  status: string;

  @ApiProperty({
    example: '2026-01-15T00:00:00Z',
    description: 'Creation date',
  })
  createdAt: Date;
}
