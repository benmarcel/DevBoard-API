import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';

@Module({
  controllers: [AppController],
  providers: [AppService],
  imports: [
    UsersModule,
    ProjectsModule,
    TasksModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        // This validates that PORT is a number, or defaults it to 3000
        PORT: Joi.number().default(3000),

        // This makes the app CRASH on start if these are missing from .env
        JWT_SECRET: Joi.string().required(),
        DATABASE_URL: Joi.string().required(),

        // You can add logic like: Only allow 'dev' or 'prod'
        NODE_ENV: Joi.string()
          .valid('development', 'production')
          .default('development'),
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        // Use the connection string provided by Supabase
        url: config.get<string>('DATABASE_URL'),
        autoLoadEntities: true, // Automatically finds your @Entity() classes

        // CRITICAL SETTINGS:
        synchronize: config.get<string>('NODE_ENV') === 'development',
        logging: config.get<string>('NODE_ENV') === 'development',

        // For Supabase/SSL connections (usually required in production)
        ssl:
          config.get<string>('NODE_ENV') === 'production'
            ? { rejectUnauthorized: false }
            : false,
      }),
    }),
  ],
})
export class AppModule {}
