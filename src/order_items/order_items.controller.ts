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
import { OrderItemsService } from './order_items.service';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('OrderItems')
@ApiBearerAuth('bearer')
@Controller('order-items')
export class OrderItemsController {
  constructor(private readonly orderItemsService: OrderItemsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Ajouter un article à une commande' })
  @ApiResponse({ status: 201, description: 'Article ajouté' })
  create(@Body() createOrderItemDto: CreateOrderItemDto, @Request() req) {
    return this.orderItemsService.create(createOrderItemDto, req.user.id);
  }

  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Articles d'une commande" })
  @ApiParam({ name: 'orderId', type: Number })
  @ApiResponse({ status: 200, description: 'Liste des articles' })
  findByOrder(@Param('orderId') orderId: string) {
    return this.orderItemsService.findByOrder(+orderId);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Tous les articles de commandes (admin)' })
  @ApiResponse({ status: 200, description: 'Liste complète' })
  findAll() {
    return this.orderItemsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Détail d'un article" })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Article trouvé' })
  @ApiResponse({ status: 404, description: 'Article introuvable' })
  findOne(@Param('id') id: string) {
    return this.orderItemsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mettre à jour un article' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Article mis à jour' })
  update(
    @Param('id') id: string,
    @Body() updateOrderItemDto: UpdateOrderItemDto,
    @Request() req,
  ) {
    return this.orderItemsService.update(+id, updateOrderItemDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Supprimer un article de commande' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Article supprimé' })
  remove(@Param('id') id: string, @Request() req) {
    return this.orderItemsService.remove(+id, req.user.id);
  }
}