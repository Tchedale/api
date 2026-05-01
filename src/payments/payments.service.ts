import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { Order, OrderStatus } from '../orders/entities/order.entity';
import { OrderItem } from '../order_items/entities/order_item.entity';
import { Commission } from '../commissions/entities/commission.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

@Injectable()
export class PaymentsService {
  private readonly commissionRate: number;

  constructor(
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Commission)
    private commissionsRepository: Repository<Commission>,
    private configService: ConfigService,
  ) {
    this.commissionRate = Number(this.configService.get('COMMISSION_RATE') ?? 5) / 100;
  }

  /**
   * Créer un paiement pour une commande
   */
  async create(createPaymentDto: CreatePaymentDto, userId: number) {
    const order = await this.ordersRepository.findOne({
      where: { id: createPaymentDto.orderId },
      relations: ['client', 'client.user'],
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.client.user.id !== userId) throw new ForbiddenException('You do not own this order');
    if (order.status === OrderStatus.CANCELLED) throw new BadRequestException('Cannot pay a cancelled order');
    if (order.status !== OrderStatus.PENDING) throw new BadRequestException('Order is already paid or processed');

    const payment = this.paymentsRepository.create({
      order,
      method: createPaymentDto.method,
      status: createPaymentDto.status ?? PaymentStatus.PENDING,
      paidAt: createPaymentDto.paidAt,
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    if (savedPayment.status === PaymentStatus.PAID) {
      await this.handlePaymentConfirmed(order);
    }

    return savedPayment;
  }

  /**
   * Actions automatiques lors de la confirmation du paiement
   */
  private async handlePaymentConfirmed(order: Order) {
    // 1. Mettre à jour le statut de la commande
    await this.ordersRepository.update(order.id, { status: OrderStatus.PAID });

    // 2. Générer les commissions par boutique
    const items = await this.orderItemsRepository.find({
      where: { order: { id: order.id } },
      relations: ['product', 'product.shop'],
    });

    // Regrouper par shop
    const shopTotals = new Map<number, { shopId: number; amount: number }>();
    for (const item of items) {
      const shopId = item.product.shop.id;
      const itemTotal = Number(item.price) * item.quantity;
      const current = shopTotals.get(shopId) ?? { shopId, amount: 0 };
      shopTotals.set(shopId, { shopId, amount: current.amount + itemTotal });
    }

    // Créer une commission par shop
    for (const { shopId, amount } of shopTotals.values()) {
      const commission = this.commissionsRepository.create({
        order: { id: order.id },
        shop: { id: shopId },
        amount: Math.round(amount * this.commissionRate * 100) / 100,
      });
      await this.commissionsRepository.save(commission);
    }
  }

  /**
   * Récupérer tous les paiements d'une commande
   */
  async findByOrder(orderId: number) {
    return this.paymentsRepository.find({
      where: { order: { id: orderId } },
      relations: ['order'],
    });
  }

  /**
   * Récupérer un paiement par son ID
   */
  async findOne(id: number) {
    const payment = await this.paymentsRepository.findOne({
      where: { id },
      relations: ['order', 'order.client', 'order.client.user'],
    });

    if (!payment) throw new NotFoundException('Payment not found');

    return payment;
  }

  /**
   * Récupérer tous les paiements (admin seulement)
   */
  async findAll() {
    return this.paymentsRepository.find({
      relations: ['order', 'order.client', 'order.client.user'],
    });
  }

  /**
   * Vérifier si l'utilisateur possède le paiement
   */
  async checkOwnership(paymentId: number, userId: number): Promise<Payment> {
    const payment = await this.findOne(paymentId);

    if (payment.order.client.user.id !== userId) {
      throw new ForbiddenException('You do not own this payment');
    }

    return payment;
  }

  /**
   * Mettre à jour un paiement (status)
   * Si PAID, déclenche la mise à jour de la commande et les commissions
   */
  async update(id: number, updatePaymentDto: UpdatePaymentDto, userId: number, isAdmin: boolean) {
    const payment = await this.findOne(id);

    if (!isAdmin) {
      await this.checkOwnership(id, userId);
    }

    const wasNotPaid = payment.status !== PaymentStatus.PAID;

    const updateData: Partial<Payment> = {};
    if (updatePaymentDto.method !== undefined) updateData.method = updatePaymentDto.method;
    if (updatePaymentDto.status !== undefined) updateData.status = updatePaymentDto.status;
    if (updatePaymentDto.paidAt !== undefined) updateData.paidAt = updatePaymentDto.paidAt;
    if (updatePaymentDto.status === PaymentStatus.PAID && !updateData.paidAt) {
      updateData.paidAt = new Date();
    }

    await this.paymentsRepository.update(id, updateData);

    // Déclencher les actions après paiement confirmé
    if (wasNotPaid && updatePaymentDto.status === PaymentStatus.PAID) {
      const order = await this.ordersRepository.findOne({
        where: { id: payment.order.id },
      });
      if (order) await this.handlePaymentConfirmed(order);
    }

    return this.findOne(id);
  }

  /**
   * Supprimer un paiement (admin uniquement)
   */
  async remove(id: number) {
    await this.findOne(id);
    await this.paymentsRepository.delete(id);
    return { message: 'Payment deleted successfully' };
  }
}
