import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HospitalModule } from './hospital/hospital.module';
import { OperatorModule } from './operator/operator.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AgencyModule } from './agency/agency.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Default-Limit großzügig (Account-Hygiene Abschnitt 2.1 verlangt nur
    // eine Begrenzung der Registrierung) — die strengere 3/Stunde-Regel für
    // /auth/register sitzt als @Throttle-Override direkt auf dem Endpunkt.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 60 }],
    }),
    PrismaModule,
    AuthModule,
    HospitalModule,
    OperatorModule,
    NotificationsModule,
    AgencyModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
