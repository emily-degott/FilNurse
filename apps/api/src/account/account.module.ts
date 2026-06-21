import { Module } from '@nestjs/common';
import { MailerModule } from '../mailer/mailer.module';
import { AccountLifecycleService } from './account-lifecycle.service';

@Module({
  imports: [MailerModule],
  providers: [AccountLifecycleService],
  exports: [AccountLifecycleService],
})
export class AccountModule {}
