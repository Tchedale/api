import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from './entities/order_item.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';

@Injectable()
export class OrderItemsService {
  constructor(
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  /**
   * Créer un article de commande
   * Vérifie que l'utilisateur possède la commande
   */
  async create(createOrderItemDto: CreateOrderItemDto, userId: number) {
    // Récupérer la commande et vérifier l'ownership
    const order = await this.ordersRepository.findOne({
      where: { id: createOrderItemDto.orderId },
      relations: ['client', 'client.user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.client.user.id !== userId) {
      throw new ForbiddenException('You do not own this order');
    }

    // Récupérer le produit
    const product = await this.productsRepository.findOne({
      where: { id: createOrderItemDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const orderItem = this.orderItemsRepository.create({
      ...createOrderItemDto,
      order,
      product,
    });

    return this.orderItemsRepository.save(orderItem);
  }

  /**
   * Récupérer tous les articles d'une commande
   */
  async findByOrder(orderId: number) {
    return this.orderItemsRepository.find({
      where: { order: { id: orderId } },
      relations: ['order', 'product'],
    });
  }

  /**
   * Récupérer un article de commande par son ID
   */
  async findOne(id: number) {
    const orderItem = await this.orderItemsRepository.findOne({
      where: { id },
      relations: ['order', 'order.client', 'order.client.user', 'product'],
    });

    if (!orderItem) {
      throw new NotFoundException('Order item not found');
    }

    return orderItem;
  }

  /**
   * Récupérer tous les articles de commande (admin seulement)
   */
  async findAll() {
    return this.orderItemsRepository.find({
      relations: ['order', 'order.client', 'order.client.user', 'product'],
    });
  }

  /**
   * Vérifier si l'utilisateur possède l'article de commande
   */
  async checkOwnership(itemId: number, userId: number): Promise<OrderItem> {
    const orderItem = await this.findOne(itemId);

    if (orderItem.order.client.user.id !== userId) {
      throw new ForbiddenException('You do not own this order item');
    }

    return orderItem;
  }

  /**
   * Mettre à jour un article de commande
   */
  async update(
    id: number,
    updateOrderItemDto: UpdateOrderItemDto,
    userId: number,
  ) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    // Exclure les champs immuables et mettre à jour seulement les champs autorisés
    const allowedFields = ['quantity', 'price'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateOrderItemDto[field] !== undefined) {
        updateData[field] = updateOrderItemDto[field];
      }
    }

    return this.orderItemsRepository.update(id, updateData);
  }

  /**
   * Supprimer un article de commande
   */
  async remove(id: number, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    await this.orderItemsRepository.delete(id);
    return { message: 'OrderItem deleted successfully' };
  }
}
