import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopCategory } from './entities/shop_category.entity';
import { Shop } from '../shops/entities/shop.entity';
import { CreateShopCategoryDto } from './dto/create-shop-category.dto';
import { UpdateShopCategoryDto } from './dto/update-shop-category.dto';

@Injectable()
export class ShopCategoriesService {
  constructor(
    @InjectRepository(ShopCategory)
    private shopCategoriesRepository: Repository<ShopCategory>,
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
  ) {}

  /**
   * Créer une catégorie de boutique
   * Vérifie que l'utilisateur possède la boutique
   */
  async create(createShopCategoryDto: CreateShopCategoryDto, userId: number) {
    const shop = await this.shopsRepository.findOne({
      where: { id: createShopCategoryDto.shopId, user: { id: userId } },
      relations: ['user'],
    });

    if (!shop) {
      throw new NotFoundException('Shop not found or not owned by you');
    }

    const shopCategory = this.shopCategoriesRepository.create({
      ...createShopCategoryDto,
      shop,
    });

    return this.shopCategoriesRepository.save(shopCategory);
  }

  /**
   * Récupérer toutes les catégories d'une boutique
   */
  async findByShop(shopId: number) {
    return this.shopCategoriesRepository.find({
      where: { shop: { id: shopId } },
      relations: ['shop'],
    });
  }

  /**
   * Récupérer une catégorie de boutique par son ID
   */
  async findOne(id: number) {
    const shopCategory = await this.shopCategoriesRepository.findOne({
      where: { id },
      relations: ['shop', 'shop.user'],
    });

    if (!shopCategory) {
      throw new NotFoundException('Shop category not found');
    }

    return shopCategory;
  }

  /**
   * Récupérer toutes les catégories de boutique (admin seulement)
   */
  async findAll() {
    return this.shopCategoriesRepository.find({
      relations: ['shop', 'shop.user'],
    });
  }

  /**
   * Vérifier si l'utilisateur possède la catégorie de boutique
   */
  async checkOwnership(
    shopCategoryId: number,
    userId: number,
  ): Promise<ShopCategory> {
    const shopCategory = await this.findOne(shopCategoryId);

    if (shopCategory.shop.user.id !== userId) {
      throw new ForbiddenException('You do not own this shop category');
    }

    return shopCategory;
  }

  /**
   * Mettre à jour une catégorie de boutique
   */
  async update(
    id: number,
    updateShopCategoryDto: UpdateShopCategoryDto,
    userId: number,
  ) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    // Exclure les champs immuables et mettre à jour seulement les champs autorisés
    const allowedFields = ['name'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateShopCategoryDto[field] !== undefined) {
        updateData[field] = updateShopCategoryDto[field];
      }
    }

    return this.shopCategoriesRepository.update(id, updateData);
  }

  /**
   * Supprimer une catégorie de boutique
   */
  async remove(id: number, userId: number) {
    // Vérifier l'ownership
    await this.checkOwnership(id, userId);

    await this.shopCategoriesRepository.delete(id);
    return { message: 'Shop category deleted successfully' };
  }
}
