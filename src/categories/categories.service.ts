import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  /**
   * Créer une catégorie (admin seulement)
   */
  async create(createCategoryDto: CreateCategoryDto) {
    let parent: Category | null = null;

    if (createCategoryDto.parentId) {
      parent = await this.categoriesRepository.findOne({
        where: { id: createCategoryDto.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    const category = this.categoriesRepository.create({
      name: createCategoryDto.name,
      ...(parent && { parent }),
    });

    return this.categoriesRepository.save(category);
  }

  /**
   * Récupérer toutes les catégories (public)
   */
  async findAll() {
    return this.categoriesRepository.find({
      relations: ['parent', 'children'],
    });
  }

  /**
   * Récupérer les catégories de niveau supérieur
   */
  async findRootCategories() {
    return this.categoriesRepository.find({
      where: { parent: IsNull() },
      relations: ['children'],
    });
  }

  /**
   * Récupérer une catégorie par son ID
   */
  async findOne(id: number) {
    const category = await this.categoriesRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  /**
   * Récupérer les sous-catégories d'une catégorie
   */
  async findChildren(id: number) {
    return this.categoriesRepository.find({
      where: { parent: { id } },
      relations: ['parent'],
    });
  }

  /**
   * Mettre à jour une catégorie (admin seulement)
   */
  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    const updateData: any = {};

    if (updateCategoryDto.name !== undefined) {
      updateData.name = updateCategoryDto.name;
    }

    if (updateCategoryDto.parentId !== undefined) {
      if (updateCategoryDto.parentId === null) {
        updateData.parent = null;
      } else {
        const parent = await this.categoriesRepository.findOne({
          where: { id: updateCategoryDto.parentId },
        });

        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }

        updateData.parent = parent;
      }
    }

    if (Object.keys(updateData).length > 0) {
      await this.categoriesRepository.update(id, updateData);
    }

    if (Object.keys(updateData).length > 0) {
      await this.categoriesRepository.update(id, updateData);
    }

    return this.findOne(id);
  }

  /**
   * Supprimer une catégorie (admin seulement)
   */
  async remove(id: number) {
    const category = await this.findOne(id);

    return this.categoriesRepository.remove(category);
  }
}
