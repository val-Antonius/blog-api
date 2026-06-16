import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PostsService } from '../posts/posts.service';

@Injectable()
export class CommentsService {
    constructor(
        @InjectRepository(Comment)
        private commentsRepository: Repository<Comment>,
        private postsService: PostsService,
    ) { }

    async create(
        postId: number,
        dto: CreateCommentDto,
        authorId: number,
    ): Promise<Comment> {
        await this.postsService.findOne(postId);

        const comment = this.commentsRepository.create({
            content: dto.content,
            postId,
            authorId,
        });

        return this.commentsRepository.save(comment);
    }

    async findAllByPost(postId: number): Promise<Comment[]> {
        await this.postsService.findOne(postId);

        return this.commentsRepository.find({
            where: { postId },
            relations: { author: true },         // object notation
            select: {
                author: { id: true, name: true },
            },
            order: { createdAt: 'DESC' },
        });
    }

    async remove(
        commentId: number,
        userId: number,
    ): Promise<{ message: string }> {
        const comment = await this.commentsRepository.findOne({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException(`Comment #${commentId} not found`);
        }

        if (comment.authorId !== userId) {
            throw new ForbiddenException('You can only delete your own comments');
        }

        await this.commentsRepository.remove(comment);
        return { message: `Comment #${commentId} deleted successfully` };
    }
}