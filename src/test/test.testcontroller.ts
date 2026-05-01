// src/test/test.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('test')
export class TestController {
  @Get('public')
  @Public()
  getPublic() {
    return 'PUBLIC';
  }

  @Roles(UserRole.CLIENT)
  @Get('client')
  clientRoute() {
    return 'CLIENT OK';
  }

  @Roles(UserRole.MERCHANT)
  @Get('merchant')
  merchantRoute() {
    return 'MERCHANT OK';
  }

  @Roles(UserRole.ADMIN)
  @Get('admin')
  adminRoute() {
    return 'ADMIN OK';
  }
}
