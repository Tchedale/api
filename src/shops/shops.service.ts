import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shop } from './entities/shop.entity';
import { User } from '../users/entities/user.entity';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  /**
   * Créer un shop (MERCHANT uniquement)
   */
  async create(createShopDto: CreateShopDto, userId: number) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const shop = this.shopsRepository.create({
      ...createShopDto,
      user,
    });

    return this.shopsRepository.save(shop);
  }

  /**
   * Récupérer tous les shops d'un merchant
   */
  async findByUser(userId: number) {
    return this.shopsRepository.find({
      where: { user: { id: userId } },
      relations: ['products', 'categories'],
    });
  }

  /**
   * Récupérer tous les shops (publique) avec pagination
   */
  async findAll(page = 1, limit = 20) {
    const take = Math.min(Math.max(1, limit), 100);
    const skip = (Math.max(1, page) - 1) * take;

    const [data, total] = await this.shopsRepository.findAndCount({
      where: { isActive: true },
      relations: ['user'],
      skip,
      take,
      order: { id: 'DESC' },
    });

    return {
      data,
      total,
      page: Math.max(1, page),
      limit: take,
      pages: Math.ceil(total / take),
    };
  }

  /**
   * Récupérer un shop spécifique
   */
  async findOne(id: number) {
    const shop = await this.shopsRepository.findOne({
      where: { id },
      relations: ['user', 'products', 'categories'],
    });

    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    return shop;
  }

  /**
   * Vérifier si l'utilisateur possède le shop
   */
  async checkOwnership(shopId: number, userId: number): Promise<Shop> {
    const shop = await this.findOne(shopId);

    if (shop.user.id !== userId) {
      throw new ForbiddenException('You do not own this shop');
    }

    return shop;
  }

  /**
   * Mettre à jour un shop
   */
  async update(id: number, updateShopDto: UpdateShopDto, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    // Exclure les champs immuables et mettre à jour seulement les champs autorisés
    const allowedFields = ['name', 'description', 'logo', 'isActive'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateShopDto[field] !== undefined) {
        updateData[field] = updateShopDto[field];
      }
    }

    if (Object.keys(updateData).length > 0) {
      await this.shopsRepository.update(id, updateData);
    }

    return this.findOne(id);
  }

  /**
   * Supprimer un shop
   */
  async remove(id: number, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    await this.shopsRepository.delete(id);
    return { message: 'Shop deleted successfully' };
  }
}
