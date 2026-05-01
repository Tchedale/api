import { ApiProperty } from '@nestjs/swagger';

export class PaginationDto {
  @ApiProperty({ example: 1, description: 'Page number (1-based)' })
  page: number;

  @ApiProperty({ example: 10, description: 'Items per page' })
  limit: number;

  @ApiProperty({ example: 100, description: 'Total items' })
  total: number;

  @ApiProperty({ example: 10, description: 'Total pages' })
  pages: number;

  @ApiProperty({ example: true, description: 'Has next page' })
  hasNext: boolean;

  @ApiProperty({ example: false, description: 'Has previous page' })
  hasPrev: boolean;
}

export class PaginatedResponseDto<T> {
  @ApiProperty({ description: 'HTTP status code' })
  statusCode: number;

  @ApiProperty({ description: 'Message' })
  message: string;

  @ApiProperty({ description: 'Data array' })
  data: T[];

  @ApiProperty({ description: 'Pagination metadata' })
  pagination: PaginationDto;

  @ApiProperty({ description: 'ISO 8601 timestamp' })
  timestamp: string;

  @ApiProperty({ description: 'Request ID (optional)' })
  requestId?: string;
}

export class SingleResponseDto<T> {
  @ApiProperty({ description: 'HTTP status code' })
  statusCode: number;

  @ApiProperty({ description: 'Message' })
  message: string;

  @ApiProperty({ description: 'Data object' })
  data: T;

  @ApiProperty({ description: 'ISO 8601 timestamp' })
  timestamp: string;

  @ApiProperty({ description: 'Request ID (optional)' })
  requestId?: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: 'HTTP status code' })
  statusCode: number;

  @ApiProperty({ description: 'ISO 8601 timestamp' })
  timestamp: string;

  @ApiProperty({ description: 'Request path' })
  path: string;

  @ApiProperty({ description: 'HTTP method' })
  method: string;

  @ApiProperty({ description: 'Error message or array of messages' })
  message: string | string[];

  @ApiProperty({ description: 'Error type', required: false })
  error?: string;

  @ApiProperty({ description: 'Request ID', required: false })
  requestId?: string;
}
