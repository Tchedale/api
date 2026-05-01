import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Commission } from './entities/commission.entity';
import { Shop } from '../shops/entities/shop.entity';

@Injectable()
export class CommissionsService {
  readonly commissionRate: number;

  constructor(
    @InjectRepository(Commission)
    private commissionsRepository: Repository<Commission>,
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
    private configService: ConfigService,
  ) {
    this.commissionRate = Number(this.configService.get('COMMISSION_RATE') ?? 5) / 100;
  }

  /**
   * Créer une commission (générée automatiquement lors d'une commande)
   */
  async create(orderId: number, shopId: number, amount: number) {
    const shop = await this.shopsRepository.findOne({
      where: { id: shopId },
    });

    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    const commission = this.commissionsRepository.create({
      order: { id: orderId },
      shop,
      amount,
    });

    return this.commissionsRepository.save(commission);
  }

  /**
   * Récupérer toutes les commissions d'un commerçant
   */
  async findByMerchant(userId: number) {
    const commissions = await this.commissionsRepository
      .createQueryBuilder('commission')
      .leftJoinAndSelect('commission.shop', 'shop')
      .leftJoinAndSelect('shop.user', 'user')
      .leftJoinAndSelect('commission.order', 'order')
      .where('user.id = :userId', { userId })
      .getMany();

    return commissions;
  }

  /**
   * Récupérer toutes les commissions (admin seulement)
   */
  async findAll() {
    return this.commissionsRepository.find({
      relations: ['shop', 'shop.user', 'order'],
    });
  }

  /**
   * Récupérer une commission par son ID
   */
  async findOne(id: number) {
    const commission = await this.commissionsRepository.findOne({
      where: { id },
      relations: ['shop', 'shop.user', 'order'],
    });

    if (!commission) {
      throw new NotFoundException('Commission not found');
    }

    return commission;
  }

  /**
   * Vérifier si l'utilisateur (commerçant) possède la commission
   */
  async checkOwnership(
    commissionId: number,
    userId: number,
  ): Promise<Commission> {
    const commission = await this.findOne(commissionId);

    if (commission.shop.user.id !== userId) {
      throw new ForbiddenException('You do not own this commission');
    }

    return commission;
  }

  /**
   * Statistiques globales (admin)
   */
  async getStats() {
    const result = await this.commissionsRepository
      .createQueryBuilder('commission')
      .select('SUM(commission.amount)', 'totalCollected')
      .addSelect('COUNT(commission.id)', 'count')
      .getRawOne<{ totalCollected: string; count: string }>();

    return {
      commissionRate: `${this.commissionRate * 100}%`,
      totalCollected: Number(result?.totalCollected ?? 0),
      totalCommissions: Number(result?.count ?? 0),
    };
  }
}
