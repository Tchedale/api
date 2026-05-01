import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Shop } from '../shops/entities/shop.entity';

export interface ProductFilterDto {
  search?: string;
  categoryId?: number;
  shopId?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
  ) {}

  /**
   * Créer un produit (uniquement pour les propriétaires du shop)
   */
  async create(createProductDto: CreateProductDto, userId: number) {
    const shop = await this.shopsRepository.findOne({
      where: { id: createProductDto.shopId },
      relations: ['user'],
    });

    if (!shop) throw new NotFoundException('Shop not found');
    if (shop.user.id !== userId) throw new ForbiddenException('You do not own this shop');

    const product = this.productsRepository.create({
      ...createProductDto,
      shop,
    });

    return this.productsRepository.save(product);
  }

  /**
   * Rechercher des produits avec filtres et pagination
   */
  async findAll(filters: ProductFilterDto = {}) {
    const { search, categoryId, shopId, minPrice, maxPrice, page = 1, limit = 20 } = filters;
    const take = Math.min(Math.max(1, limit), 100);
    const skip = (Math.max(1, page) - 1) * take;

    const qb = this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.shop', 'shop')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.shopCategory', 'shopCategory')
      .where('product.isActive = :active', { active: true })
      .andWhere('shop.isActive = :shopActive', { shopActive: true });

    if (search) {
      qb.andWhere(
        '(LOWER(product.name) LIKE :search OR LOWER(product.description) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    if (categoryId) {
      qb.andWhere('category.id = :categoryId', { categoryId });
    }

    if (shopId) {
      qb.andWhere('shop.id = :shopId', { shopId });
    }

    if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    const [data, total] = await qb
      .orderBy('product.id', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return {
      data,
      total,
      page: Math.max(1, page),
      limit: take,
      pages: Math.ceil(total / take),
    };
  }

  /**
   * Récupérer tous les produits d'un shop
   */
  async findByShop(shopId: number) {
    return this.productsRepository.find({
      where: { shop: { id: shopId }, isActive: true },
      relations: ['shop', 'category', 'shopCategory'],
    });
  }

  /**
   * Récupérer un produit spécifique
   */
  async findOne(id: number) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['shop', 'category', 'shopCategory', 'shop.user'],
    });

    if (!product) throw new NotFoundException('Product not found');

    return product;
  }

  /**
   * Vérifier si l'utilisateur possède le produit
   */
  async checkOwnership(productId: number, userId: number): Promise<Product> {
    const product = await this.findOne(productId);

    if (product.shop.user.id !== userId) {
      throw new ForbiddenException('You do not own this product');
    }

    return product;
  }

  /**
   * Mettre à jour un produit
   */
  async update(id: number, updateProductDto: UpdateProductDto, userId: number) {
    await this.checkOwnership(id, userId);

    const allowedFields = ['name', 'description', 'price', 'stock', 'categoryId', 'shopCategoryId', 'isActive', 'images'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (updateProductDto[field] !== undefined) {
        updateData[field] = updateProductDto[field];
      }
    }

    if (Object.keys(updateData).length > 0) {
      await this.productsRepository.update(id, updateData);
    }

    return this.findOne(id);
  }

  /**
   * Supprimer un produit
   */
  async remove(id: number, userId: number) {
    await this.checkOwnership(id, userId);
    await this.productsRepository.delete(id);
    return { message: 'Product deleted successfully' };
  }
}
