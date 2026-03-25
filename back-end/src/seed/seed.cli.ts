import { NestFactory } from '@nestjs/core';
import { SeedModule } from './seed.module';
import { SeedService } from './seed.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(SeedModule);

  const seedService = app.get(SeedService);

  try {
    await seedService.execute();
    Logger.log('Seeding done successfully');
  } catch (err) {
    Logger.error('Error while seeding', err);
  } finally {
    await app.close();
    process.exit();
  }
}

bootstrap();