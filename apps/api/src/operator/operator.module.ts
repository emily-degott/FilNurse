import { Module } from '@nestjs/common';
import { OperatorController } from './operator.controller';
import { OperatorService } from './operator.service';
import { AccountModule } from '../account/account.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AccountModule, AuthModule],
  controllers: [OperatorController],
  providers: [OperatorService],
})
export class OperatorModule {}
