import { Controller, Get, Inject, Param } from '@nestjs/common';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';

@Controller('file-get-url')
export class FileGetUrlController {
  constructor(
    @Inject('FILE_GET_SERVICES')
    private readonly fileGetUrlService: FileGetUrlService,
  ) {}

  @Get('profile-picture/:name')
  async getPresignedUrl(
    @Param('name') name: string,
  ): // @Param('bucket') bucket: string,
  // @Param('key') key: string,
  Promise<{ presignedUrl: string }> {
    const presignedUrl = await this.fileGetUrlService.getProfileImagesUrlFromS3(
      name,
    );
    return { presignedUrl };
  }
}
