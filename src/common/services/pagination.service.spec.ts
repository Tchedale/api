import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaginationService } from '../services/pagination.service';
import { Shop } from '../../shops/entities/shop.entity';

describe('PaginationService', () => {
  let service: PaginationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaginationService],
    }).compile();

    service = module.get<PaginationService>(PaginationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('parsePaginationParams', () => {
    it('should use default values when none provided', () => {
      const result = service.parsePaginationParams();
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.skip).toBe(0);
      expect(result.take).toBe(10);
    });

    it('should return correct skip value for page 2', () => {
      const result = service.parsePaginationParams(2, 10);
      expect(result.skip).toBe(10);
      expect(result.page).toBe(2);
    });

    it('should enforce maximum limit of 100', () => {
      const result = service.parsePaginationParams(1, 200);
      expect(result.limit).toBe(100);
    });

    it('should enforce minimum page of 1', () => {
      const result = service.parsePaginationParams(0, 10);
      expect(result.page).toBe(1);
    });
  });

  describe('parseSortParams', () => {
    it('should parse ascending sort', () => {
      const result = service.parseSortParams('name');
      expect(result['name']).toBe('ASC');
    });

    it('should parse descending sort', () => {
      const result = service.parseSortParams('-createdAt');
      expect(result['createdAt']).toBe('DESC');
    });

    it('should return default sort when undefined', () => {
      const result = service.parseSortParams();
      expect(result['id']).toBe('DESC');
    });

    it('should handle multiple fields', () => {
      const result = service.parseSortParams('name,-createdAt');
      expect(result['name']).toBe('ASC');
      expect(result['createdAt']).toBe('DESC');
    });
  });
});
