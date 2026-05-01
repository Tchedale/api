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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Shops')
@Controller('shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new shop' })
  @ApiResponse({
    status: 201,
    description: 'Shop created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Only merchants can create shops' })
  create(@Body() createShopDto: CreateShopDto, @Request() req) {
    return this.shopsService.create(createShopDto, req.user.id);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all active shops' })
  @ApiQuery({
    name: 'page',
    type: 'number',
    required: false,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: 'number',
    required: false,
    example: 10,
  })
  @ApiQuery({
    name: 'sort',
    type: 'string',
    required: false,
    example: '-createdAt',
  })
  @ApiResponse({
    status: 200,
    description: 'Shops retrieved successfully',
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sort') sort?: string,
  ) {
    return this.shopsService.findAll(page ? +page : 1, limit ? +limit : 20);
  }

  @Get('my-shops')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Get my shops (merchant only)' })
  @ApiResponse({
    status: 200,
    description: 'Your shops retrieved successfully',
  })
  findMy(@Request() req) {
    return this.shopsService.findByUser(req.user.id);
  }

  @Get(':id')
  @Public()
  @ApiParam({ name: 'id', type: 'number', description: 'Shop ID' })
  @ApiOperation({ summary: 'Get shop details' })
  @ApiResponse({
    status: 200,
    description: 'Shop retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Shop not found' })
  findOne(@Param('id') id: string) {
    return this.shopsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiParam({ name: 'id', type: 'number', description: 'Shop ID' })
  @ApiOperation({ summary: 'Update shop' })
  @ApiResponse({
    status: 200,
    description: 'Shop updated successfully',
  })
  @ApiResponse({ status: 403, description: 'Cannot update other shops' })
  update(
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto,
    @Request() req,
  ) {
    return this.shopsService.update(+id, updateShopDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'id', type: 'number', description: 'Shop ID' })
  @ApiOperation({ summary: 'Delete shop' })
  @ApiResponse({
    status: 204,
    description: 'Shop deleted',
  })
  @ApiResponse({ status: 403, description: 'Cannot delete other shops' })
  remove(@Param('id') id: string, @Request() req) {
    return this.shopsService.remove(+id, req.user.id);
  }
}
