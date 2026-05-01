import { Injectable } from '@nestjs/common';
import { FindOptionsOrder, FindOptionsWhere, ObjectLiteral, Repository } from 'typeorm';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
}

export interface PaginationResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

@Injectable()
export class PaginationService {
  /**
   * Parse les paramètres de pagination
   * @param page Page number (1-based)
   * @param limit Items per page
   * @returns Pagination result avec skip et take
   */
  parsePaginationParams(page?: number, limit?: number) {
    const pageNum = Math.max(1, page || 1);
    const limitNum = Math.min(Math.max(1, limit || 10), 100); // Max 100 items per page
    const skip = (pageNum - 1) * limitNum;

    return { skip, take: limitNum, page: pageNum, limit: limitNum };
  }

  /**
   * Parse les paramètres de tri
   * @param sort Format: "field" ou "-field" pour DESC
   * @returns TypeORM order object
   */
  parseSortParams(sort?: string): FindOptionsOrder<any> {
    if (!sort) return { id: 'DESC' }; // Default sort

    const order: FindOptionsOrder<any> = {};
    const fields = sort.split(',').map((f) => f.trim());

    for (const field of fields) {
      if (field.startsWith('-')) {
        order[field.substring(1)] = 'DESC';
      } else {
        order[field] = 'ASC';
      }
    }

    return order;
  }

  /**
   * Exécute une requête paginée
   */
  async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    params: PaginationParams,
    where?: FindOptionsWhere<T>,
    order?: FindOptionsOrder<T>,
  ): Promise<PaginationResult<T>> {
    const { skip, take, page, limit } = this.parsePaginationParams(
      params.page,
      params.limit,
    );
    const sortOrder = order || this.parseSortParams(params.sort);

    const [data, total] = await repository.findAndCount({
      where,
      order: sortOrder,
      skip,
      take,
    });

    const pages = Math.ceil(total / limit);
    const hasNext = page < pages;
    const hasPrev = page > 1;

    return {
      data,
      page,
      limit,
      total,
      pages,
      hasNext,
      hasPrev,
    };
  }
}
