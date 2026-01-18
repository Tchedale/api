import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from 'src/users/users.module';
import { PassportModule } from '@nestjs/passport/dist/passport.module';
import { JwtModule } from '@nestjs/jwt/dist/jwt.module';
//import { JwtStrategy } from './strategies/jwt.strategy';


@Module({
  providers: [AuthService],
  controllers: [AuthController],
   imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({}),
  ],
})
export class AuthModule {}
