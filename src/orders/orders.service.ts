import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from '../order_items/entities/order_item.entity';
import { Product } from '../products/entities/product.entity';
import { Client } from '../clients/entities/client.entity';
import { Shop } from '../shops/entities/shop.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(Client)
    private readonly clientsRepository: Repository<Client>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Shop)
    private readonly shopsRepository: Repository<Shop>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Créer une commande avec ses articles (transaction atomique)
   */
  async create(createOrderDto: CreateOrderDto, userId: number) {
    const client = await this.clientsRepository.findOne({
      where: { user: { id: userId } },
    });

    if (!client) {
      throw new NotFoundException('Client profile not found. Please create a client profile first.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Charger et valider tous les produits
      const productIds = createOrderDto.items.map((i) => i.productId);
      const products = await queryRunner.manager.find(Product, {
        where: productIds.map((id) => ({ id })),
        relations: ['shop', 'shop.user'],
      });

      if (products.length !== productIds.length) {
        throw new NotFoundException('One or more products not found');
      }

      // Vérifier le stock et calculer le total
      let total = 0;
      const itemsData: { product: Product; quantity: number; price: number }[] = [];

      for (const itemDto of createOrderDto.items) {
        const product = products.find((p) => p.id === itemDto.productId);
        if (!product) throw new NotFoundException(`Product ${itemDto.productId} not found`);
        if (!product.isActive) throw new BadRequestException(`Product "${product.name}" is not available`);
        if (product.stock < itemDto.quantity) {
          throw new BadRequestException(
            `Insufficient stock for "${product.name}": requested ${itemDto.quantity}, available ${product.stock}`,
          );
        }
        total += Number(product.price) * itemDto.quantity;
        itemsData.push({ product, quantity: itemDto.quantity, price: Number(product.price) });
      }

      // Créer la commande
      const order = queryRunner.manager.create(Order, {
        client,
        status: OrderStatus.PENDING,
        total: Math.round(total * 100) / 100,
      });
      const savedOrder = await queryRunner.manager.save(Order, order);

      // Créer les order items + décrémenter le stock
      for (const { product, quantity, price } of itemsData) {
        const item = queryRunner.manager.create(OrderItem, {
          order: savedOrder,
          product,
          quantity,
          price,
        });
        await queryRunner.manager.save(OrderItem, item);
        await queryRunner.manager.update(Product, product.id, {
          stock: product.stock - quantity,
        });
      }

      await queryRunner.commitTransaction();

      return this.findOne(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Récupérer toutes les commandes du client
   */
  async findByClient(userId: number) {
    const client = await this.clientsRepository.findOne({
      where: { user: { id: userId } },
    });

    if (!client) {
      throw new NotFoundException('Client profile not found');
    }

    return this.ordersRepository.find({
      where: { client: { id: client.id } },
      relations: ['items', 'items.product', 'items.product.shop'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Récupérer les commandes contenant des articles d'un marchand
   */
  async findByMerchant(userId: number) {
    return this.ordersRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'item')
      .leftJoinAndSelect('item.product', 'product')
      .leftJoinAndSelect('product.shop', 'shop')
      .leftJoinAndSelect('shop.user', 'shopUser')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('client.user', 'clientUser')
      .where('shopUser.id = :userId', { userId })
      .orderBy('order.createdAt', 'DESC')
      .getMany();
  }

  /**
   * Récupérer une commande par son ID
   */
  async findOne(id: number) {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: [
        'client',
        'client.user',
        'items',
        'items.product',
        'items.product.shop',
        'items.product.shop.user',
      ],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  /**
   * Récupérer toutes les commandes (admin seulement)
   */
  async findAll() {
    return this.ordersRepository.find({
      relations: ['client', 'client.user', 'items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Statistiques pour l'admin
   */
  async getStats() {
    const [orders, total] = await this.ordersRepository.findAndCount();

    const revenue = await this.ordersRepository
      .createQueryBuilder('order')
      .select('SUM(order.total)', 'total')
      .where('order.status IN (:...statuses)', { statuses: [OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED] })
      .getRawOne<{ total: string }>();

    const byStatus = await this.ordersRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(order.id)', 'count')
      .groupBy('order.status')
      .getRawMany<{ status: string; count: string }>();

    return {
      totalOrders: total,
      totalRevenue: Number(revenue?.total ?? 0),
      byStatus: byStatus.reduce((acc, row) => ({ ...acc, [row.status]: Number(row.count) }), {} as Record<string, number>),
    };
  }

  /**
   * Vérifier si l'utilisateur possède la commande
   */
  async checkOwnership(orderId: number, userId: number): Promise<Order> {
    const order = await this.findOne(orderId);

    if (order.client.user.id !== userId) {
      throw new ForbiddenException('You do not own this order');
    }

    return order;
  }

  /**
   * Mettre à jour le statut d'une commande (marchand ou admin)
   */
  async updateStatus(id: number, status: OrderStatus, userId: number, isAdmin: boolean) {
    const order = await this.findOne(id);

    if (!isAdmin) {
      // Le marchand ne peut que passer à SHIPPED les commandes de ses shops
      const isOrderFromMerchant = order.items.some(
        (item) => item.product.shop.user.id === userId,
      );
      if (!isOrderFromMerchant) {
        throw new ForbiddenException('You do not have orders in this order');
      }
      if (status !== OrderStatus.SHIPPED) {
        throw new ForbiddenException('Merchants can only mark orders as SHIPPED');
      }
      if (order.status !== OrderStatus.PAID) {
        throw new BadRequestException('Order must be PAID before it can be SHIPPED');
      }
    }

    await this.ordersRepository.update(id, { status });
    return this.findOne(id);
  }

  /**
   * Annuler une commande (client uniquement, si PENDING)
   */
  async cancel(id: number, userId: number) {
    const order = await this.checkOwnership(id, userId);

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only PENDING orders can be cancelled');
    }

    // Restorer le stock
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const item of order.items) {
        await queryRunner.manager.update(Product, item.product.id, {
          stock: () => `stock + ${item.quantity}`,
        });
      }
      await queryRunner.manager.update(Order, id, { status: OrderStatus.CANCELLED });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    return this.findOne(id);
  }

  /**
   * Supprimer une commande (admin uniquement)
   */
  async remove(id: number) {
    await this.findOne(id);
    await this.ordersRepository.delete(id);
    return { message: 'Order deleted successfully' };
  }
}
