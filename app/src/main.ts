import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseSeederService } from './services/database-seeder.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: '*',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      credentials: false,
    },
  });

  // Seed database with initial data
  const seederService = app.get<DatabaseSeederService>(DatabaseSeederService);
  await seederService.seed();

  await app.listen(3000);
}

bootstrap().catch((err) => {
  console.error('Erreur au démarrage de l’application :', err);
});
