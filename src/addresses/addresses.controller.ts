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
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Addresses')
@ApiBearerAuth('bearer')
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Créer une adresse de livraison' })
  @ApiResponse({ status: 201, description: 'Adresse créée' })
  create(@Body() createAddressDto: CreateAddressDto, @Request() req) {
    return this.addressesService.create(createAddressDto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mes adresses de livraison' })
  @ApiResponse({ status: 200, description: 'Liste des adresses' })
  findByClient(@Request() req) {
    return this.addressesService.findByClient(req.user.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Détail d'une adresse" })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Adresse trouvée' })
  @ApiResponse({ status: 404, description: 'Adresse introuvable' })
  findOne(@Param('id') id: string) {
    return this.addressesService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mettre à jour une adresse' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Adresse mise à jour' })
  update(
    @Param('id') id: string,
    @Body() updateAddressDto: UpdateAddressDto,
    @Request() req,
  ) {
    return this.addressesService.update(+id, updateAddressDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Supprimer une adresse' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Adresse supprimée' })
  remove(@Param('id') id: string, @Request() req) {
    return this.addressesService.remove(+id, req.user.id);
  }
}