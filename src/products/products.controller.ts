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
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';
import { Product } from './entities/product.entity';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Créer un produit (marchand)' })
  @ApiResponse({ status: 201, type: Product })
  create(@Body() createProductDto: CreateProductDto, @Request() req) {
    return this.productsService.create(createProductDto, req.user.id);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Liste des produits avec filtres et pagination' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'categoryId', required: false, type: Number })
  @ApiQuery({ name: 'shopId', required: false, type: Number })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, schema: { properties: { data: { type: 'array', items: { '$ref': '#/components/schemas/Product' } }, total: { type: 'number' }, page: { type: 'number' }, limit: { type: 'number' }, pages: { type: 'number' } } } })
  findAll(
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: number,
    @Query('shopId') shopId?: number,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.productsService.findAll({ search, categoryId: categoryId ? +categoryId : undefined, shopId: shopId ? +shopId : undefined, minPrice: minPrice ? +minPrice : undefined, maxPrice: maxPrice ? +maxPrice : undefined, page: page ? +page : 1, limit: limit ? +limit : 20 });
  }

  @Get('shop/:shopId')
  @Public()
  @ApiOperation({ summary: "Produits d'une boutique" })
  @ApiResponse({ status: 200, type: [Product] })
  findByShop(@Param('shopId') shopId: string) {
    return this.productsService.findByShop(+shopId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: "Détail d'un produit" })
  @ApiResponse({ status: 200, type: Product })
  @ApiResponse({ status: 404, description: 'Produit introuvable' })
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Mettre à jour un produit (marchand)' })
  @ApiResponse({ status: 200, type: Product })
  update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @Request() req,
  ) {
    return this.productsService.update(+id, updateProductDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Supprimer un produit (marchand)' })
  @ApiResponse({ status: 200, description: 'Produit supprimé' })
  remove(@Param('id') id: string, @Request() req) {
    return this.productsService.remove(+id, req.user.id);
  }
}