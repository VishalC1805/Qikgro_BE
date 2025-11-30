import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InstagramBasic } from 'src/typeorm/platforms/instagram/instagramBasic.entity';
import { IgMedia } from 'src/typeorm/platforms/instagram/media/igMedia.entity';
import { IgStory } from 'src/typeorm/platforms/instagram/media/story.entity';
import { Repository } from 'typeorm';

@Injectable()
export class InstagramMethodsService {
  constructor(
    @InjectRepository(IgStory)
    private readonly igStoryRepository: Repository<IgStory>,

    @InjectRepository(IgMedia)
    private readonly igMediaRepository: Repository<IgMedia>,
  ) {}
  async getStories() {
    await this.igStoryRepository.find();
  }

  async findPostByMediaId(id: string) {
    return await this.igMediaRepository.findOne({ where: { media_id: id } });
  }

  async savePostData(postData, instagramBasicId) {
    const { id, permalink, timestamp, ...post_data } = postData;
    const post = this.igMediaRepository.create({
      ...post_data,
      media_id: id,
      pram_link: permalink,
      post_at: timestamp,
      instagram_profile: instagramBasicId,
    });

    return await this.igMediaRepository.save(post);
  }

  async updatePostData(postData) {
    const { id, permalink, timestamp, ...post_data } = postData;

    return await this.igMediaRepository.update(
      { media_id: id },
      { ...post_data, pram_link: permalink, post_at: timestamp },
    );
  }

  async upsertIgPostMedia(postData, instagramBasicId) {
    const { id, permalink, timestamp, ...post_data } = postData;
    let existPostMedia = await this.igMediaRepository.findOne({
      where: { media_id: id },
    });

    if (existPostMedia) {
      const { like_count, is_comment_enabled, comments_count, thumbnail_url } =
        postData;
      const postDataUpdated = await this.igMediaRepository
        .createQueryBuilder('ig_media')
        .update()
        .set({
          media_id: id,
          caption: postData.campaign,
          comments_count,
          is_comment_enabled,
          like_count,
          thumbnail_url,
        })
        .where('id = :id', { id: existPostMedia.id })
        .execute();

      return 'post Data Update Successfully';
    } else {
      const post = this.igMediaRepository.create({
        ...post_data,
        media_id: id,
        pram_link: permalink,
        post_at: timestamp,
        instagram_profile: instagramBasicId,
      });
      await this.igMediaRepository.save(post);
      return 'post Data created Successfully';
    }
  }
}
