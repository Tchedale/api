import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('audit_logs')
@Index(['entityType', 'entityId'])
@Index(['userId'])
@Index(['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  entityType: string;

  @Column({ type: 'varchar' })
  entityId: string;

  @Column()
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ';

  @Column({ nullable: true })
  userId: number;

  @Column({ type: 'json', nullable: true })
  previousValue: Record<string, any>;

  @Column({ type: 'json', nullable: true })
  newValue: Record<string, any>;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger('AuditService');

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
  ) {}

  /**
   * Log an action
   */
  async log(
    entityType: string,
    entityId: number | string,
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'READ',
    userId?: number,
    previousValue?: Record<string, any>,
    newValue?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string,
  ) {
    try {
      await this.auditRepository.save({
        entityType,
        entityId: String(entityId),
        action,
        userId,
        previousValue,
        newValue,
        ipAddress,
        userAgent,
      });
    } catch (error) {
      this.logger.error(
        `Failed to log audit for ${entityType}:${entityId}`,
        error,
      );
    }
  }

  /**
   * Get audit logs for an entity
   */
  async getAuditLogs(
    entityType: string,
    entityId: number | string,
    limit = 100,
  ) {
    return this.auditRepository.find({
      where: { entityType, entityId: String(entityId) },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get user's recent actions
   */
  async getUserActions(userId: number, limit = 50) {
    return this.auditRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get action history
   */
  async getActionHistory(entityType: string, entityId: number | string) {
    const logs = await this.getAuditLogs(entityType, entityId);
    return logs.map((log) => ({
      timestamp: log.createdAt,
      action: log.action,
      user: log.userId,
      changes: {
        from: log.previousValue,
        to: log.newValue,
      },
    }));
  }
}
