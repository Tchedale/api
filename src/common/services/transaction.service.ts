import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger('TransactionService');

  constructor(private readonly dataSource: DataSource) {}

  /**
   * Execute a callback within a database transaction
   * @param callback Async function to execute within the transaction
   * @returns Result of the callback
   */
  async runInTransaction<T>(
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await callback(queryRunner.manager);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('Transaction failed and rolled back', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Create order and order items in a single transaction
   * Ensures data consistency: if any item fails, the entire order is rolled back
   */
  async createOrderWithItems<T>(
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.runInTransaction(callback);
  }

  /**
   * Process payment and update order status atomically
   */
  async processPayment<T>(
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.runInTransaction(callback);
  }
}
