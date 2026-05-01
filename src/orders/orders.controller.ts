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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Order, OrderStatus } from './entities/order.entity';

@ApiTags('Orders')
@ApiBearerAuth('bearer')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Créer une commande avec articles' })
  @ApiResponse({ status: 201, type: Order })
  @ApiResponse({ status: 400, description: 'Stock insuffisant ou produit indisponible' })
  create(@Body() createOrderDto: CreateOrderDto, @Request() req) {
    return this.ordersService.create(createOrderDto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mes commandes (client)' })
  @ApiResponse({ status: 200, type: [Order] })
  findByClient(@Request() req) {
    return this.ordersService.findByClient(req.user.id);
  }

  @Get('merchant')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiOperation({ summary: 'Commandes reçues sur mes boutiques (marchand)' })
  @ApiResponse({ status: 200, type: [Order] })
  findByMerchant(@Request() req) {
    return this.ordersService.findByMerchant(req.user.id);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Toutes les commandes (admin)' })
  @ApiResponse({ status: 200, type: [Order] })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get('admin/stats')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Statistiques commandes (admin)' })
  getStats() {
    return this.ordersService.getStats();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Détail d'une commande" })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: Order })
  @ApiResponse({ status: 404, description: 'Commande introuvable' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(+id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mettre à jour le statut (marchand: SHIPPED / admin: tout)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: Order })
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateOrderDto,
    @Request() req,
  ) {
    const isAdmin = req.user.role === UserRole.ADMIN;
    return this.ordersService.updateStatus(+id, body.status as OrderStatus, req.user.id, isAdmin);
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Annuler une commande PENDING (client)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, type: Order })
  cancel(@Param('id') id: string, @Request() req) {
    return this.ordersService.cancel(+id, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une commande (admin)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 204, description: 'Commande supprimée' })
  remove(@Param('id') id: string) {
    return this.ordersService.remove(+id);
  }
}
