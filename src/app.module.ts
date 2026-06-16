import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { Post } from './posts/entities/post.entity';
import { Comment } from './comments/entities/comment.entity';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { CommentsModule } from './comments/comments.module';

@Module({
  imports: [
    // Load .env secara global ke seluruh aplikasi
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Koneksi database dinamis (Dev/Test) menggunakan nilai dari .env
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const isTest = process.env.NODE_ENV === 'test';
        return {
          type: 'postgres',
          host: isTest
            ? configService.get<string>('TEST_DB_HOST')
            : configService.get<string>('DB_HOST'),
          port: isTest
            ? configService.get<number>('TEST_DB_PORT')
            : configService.get<number>('DB_PORT'),
          username: isTest
            ? configService.get<string>('TEST_DB_USERNAME')
            : configService.get<string>('DB_USERNAME'),
          password: isTest
            ? configService.get<string>('TEST_DB_PASSWORD')
            : configService.get<string>('DB_PASSWORD'),
          database: isTest
            ? configService.get<string>('TEST_DB_NAME')
            : configService.get<string>('DB_NAME'),
          entities: [User, Post, Comment],
          synchronize: true, // auto-create table dari entity — HANYA untuk development & test
        };
      },
      inject: [ConfigService],
    }),

    AuthModule,
    UsersModule,
    PostsModule,
    CommentsModule,
  ],
})
export class AppModule { }