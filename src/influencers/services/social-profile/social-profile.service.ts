import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Youtube_auth } from 'src/typeorm/platforms/youtube/youtube_auth.entity';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { Youtube_video } from 'src/typeorm/platforms/youtube/youtube_videos.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SocialProfileService {
  constructor(
    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,
    @InjectRepository(Youtube_auth)
    private readonly youtubeAuthRepository: Repository<Youtube_auth>,
    @InjectRepository(Youtube_channel_details)
    private readonly youtubeChannelRepository: Repository<Youtube_channel_details>,

    @InjectRepository(Youtube_video)
    private readonly youtubeVideoRepository: Repository<Youtube_video>,
  ) {}

  async getInfluencer() {
    return await this.influencerRepository.find({
      relations: ['users'],
    });
  }

  async findChannelsDetailsByInfluencerId(id: number) {
    return await this.youtubeChannelRepository.findOne({
      where: { influencer: { id } },
      select: [
        'id',
        'channel_name',
        'user_name',
        'channel_id',
        'channel_description',
        'channel_publish',
        'channel_profile_url',
        'total_views',
        'subscriber_count',
        'videos_uploaded',
      ],
    });
  }
  async findYoutubeVideoByChannelId(id: number, channelId: string) {
    return await this.youtubeVideoRepository.find({
      where: {
        youtube_channel_details: { id },
        youtube_channel_id: channelId,
      },
      select: [
        'id',
        'video_id',
        'publish_date',
        'youtube_channel_id',
        'title',
        'description',
        'thumbnails',
        'tags',
        'category_id',
        'default_language',
        'default_audio_language',
        'views',
        'likes',
        'favorite_count',
        'comment_count',
      ],
    });
  }
}
