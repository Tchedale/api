import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ShopCategoriesService } from './shop_categories.service';
import { CreateShopCategoryDto } from './dto/create-shop-category.dto';
import { UpdateShopCategoryDto } from './dto/update-shop-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('ShopCategories')
@ApiBearerAuth('bearer')
@Controller('shop-categories')
export class ShopCategoriesController {
  constructor(private readonly shopCategoriesService: ShopCategoriesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiOperation({ summary: 'Créer une catégorie de boutique (marchand)' })
  @ApiResponse({ status: 201, description: 'Catégorie créée' })
  create(@Body() createShopCategoryDto: CreateShopCategoryDto, @Request() req) {
    return this.shopCategoriesService.create(
      createShopCategoryDto,
      req.user.id,
    );
  }

  @Get('shop/:shopId')
  @Public()
  @ApiOperation({ summary: "Catégories d'une boutique (public)" })
  @ApiParam({ name: 'shopId', type: Number })
  @ApiResponse({ status: 200, description: 'Liste des catégories' })
  findByShop(@Param('shopId') shopId: string) {
    return this.shopCategoriesService.findByShop(+shopId);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Toutes les catégories des boutiques (admin)' })
  @ApiResponse({ status: 200, description: 'Liste complète' })
  findAll() {
    return this.shopCategoriesService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Détail d'une catégorie de boutique" })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Catégorie trouvée' })
  @ApiResponse({ status: 404, description: 'Catégorie introuvable' })
  findOne(@Param('id') id: string) {
    return this.shopCategoriesService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiOperation({ summary: 'Mettre à jour une catégorie de boutique' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Catégorie mise à jour' })
  update(
    @Param('id') id: string,
    @Body() updateShopCategoryDto: UpdateShopCategoryDto,
    @Request() req,
  ) {
    return this.shopCategoriesService.update(
      +id,
      updateShopCategoryDto,
      req.user.id,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiOperation({ summary: 'Supprimer une catégorie de boutique' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Catégorie supprimée' })
  remove(@Param('id') id: string, @Request() req) {
    return this.shopCategoriesService.remove(+id, req.user.id);
  }
}