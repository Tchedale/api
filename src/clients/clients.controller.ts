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
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Clients')
@ApiBearerAuth('bearer')
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mon profil client' })
  @ApiResponse({ status: 200, description: 'Profil client' })
  getProfile(@Request() req) {
    return this.clientsService.getProfile(req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Créer un profil client' })
  @ApiResponse({ status: 201, description: 'Profil créé' })
  create(@Body() createClientDto: CreateClientDto, @Request() req) {
    return this.clientsService.create(createClientDto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Tous les clients (admin)' })
  @ApiResponse({ status: 200, description: 'Liste des clients' })
  findAll() {
    return this.clientsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Détail d'un client" })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Client trouvé' })
  @ApiResponse({ status: 404, description: 'Client introuvable' })
  findOne(@Param('id') id: string) {
    return this.clientsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Mettre à jour mon profil client' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Profil mis à jour' })
  update(
    @Param('id') id: string,
    @Body() updateClientDto: UpdateClientDto,
    @Request() req,
  ) {
    return this.clientsService.update(+id, updateClientDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.CLIENT)
  @ApiOperation({ summary: 'Supprimer mon profil client' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Profil supprimé' })
  remove(@Param('id') id: string, @Request() req) {
    return this.clientsService.remove(+id, req.user.id);
  }
}