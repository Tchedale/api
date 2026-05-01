import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CommissionsService } from './commissions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Commissions')
@Controller('commissions')
export class CommissionsController {
  constructor(private readonly commissionsService: CommissionsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Mes commissions (marchand)' })
  findByMerchant(@Request() req) {
    return this.commissionsService.findByMerchant(req.user.id);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Toutes les commissions (admin)' })
  findAll() {
    return this.commissionsService.findAll();
  }

  @Get('admin/stats')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Stats commissions: taux configuré + total collecté' })
  getStats() {
    return this.commissionsService.getStats();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.MERCHANT, UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Détail d\'une commission' })
  findOne(@Param('id') id: string) {
    return this.commissionsService.findOne(+id);
  }
}
