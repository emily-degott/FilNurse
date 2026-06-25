import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

// FRONTEND_URL ist kommagetrennt, damit Produktion (Vercel-Domain) und z.B.
// Vercel-Preview-Deployments gleichzeitig erlaubt werden können; trailing
// Slashes werden entfernt, da der Origin-Header sie nie enthält (häufige
// Fehlerquelle beim Copy-Paste der Vercel-URL in die Railway-Env-Var).
function parseAllowedOrigins(): string[] {
  const raw = process.env.FRONTEND_URL ?? 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: parseAllowedOrigins(),
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
