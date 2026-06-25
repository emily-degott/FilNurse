import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // Für Load-Balancer-/Orchestrierungs-Healthchecks — bewusst ohne Guard und
  // ohne Rate-Limit, da Healthchecks oft im Sekundentakt abgefragt werden.
  @SkipThrottle()
  @Get('health')
  health(): { status: string; timestamp: string } {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
