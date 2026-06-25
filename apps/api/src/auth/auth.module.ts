import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { MailerModule } from '../mailer/mailer.module';
import { AccountModule } from '../account/account.module';
import { getJwtSecret } from './jwt-secret';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // registerAsync statt register: die Factory läuft erst beim Auflösen der
    // Dependency-Injection (nach ConfigModule.forRoot()'s dotenv-Ladevorgang),
    // nicht beim statischen Import von auth.module.ts. Mit `register()` würde
    // getJwtSecret() in lokalem Dev (ohne von außen gesetzte JWT_SECRET-
    // Env-Var) immer vor dem .env-Laden ausgeführt und fälschlich werfen.
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtSecret(),
        signOptions: {
          expiresIn: (process.env.JWT_EXPIRES_IN ??
            '15m') as `${number}${'s' | 'm' | 'h' | 'd'}`,
        },
      }),
    }),
    MailerModule,
    AccountModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtModule],
})
export class AuthModule {}
