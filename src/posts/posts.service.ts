import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Post)
        private postsRepository: Repository<Post>,
    ) { }

    async create(dto: CreatePostDto, authorId: number): Promise<Post> {
        const post = this.postsRepository.create({
            ...dto,
            authorId,
        });
        return this.postsRepository.save(post);
    }

    async findAll(): Promise<Post[]> {
        return this.postsRepository.find({
            relations: { author: true },         // object notation, bukan array
            select: {
                author: { id: true, name: true, email: true },
            },
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: number): Promise<Post> {
        const post = await this.postsRepository.findOne({
            where: { id },
            relations: {                          // object notation untuk nested relation
                author: true,
                comments: {
                    author: true,
                },
            },
            select: {
                author: { id: true, name: true, email: true },
                comments: {
                    id: true,
                    content: true,
                    createdAt: true,
                    author: { id: true, name: true },
                },
            },
        });

        if (!post) {
            throw new NotFoundException(`Post #${id} not found`);
        }

        return post;
    }

    async update(id: number, dto: UpdatePostDto, userId: number): Promise<Post> {
        const post = await this.findOne(id);

        if (post.authorId !== userId) {
            throw new ForbiddenException('You can only edit your own posts');
        }

        Object.assign(post, dto);
        return this.postsRepository.save(post);
    }

    async remove(id: number, userId: number): Promise<{ message: string }> {
        const post = await this.findOne(id);

        if (post.authorId !== userId) {
            throw new ForbiddenException('You can only delete your own posts');
        }

        await this.postsRepository.remove(post);
        return { message: `Post #${id} deleted successfully` };
    }
}