import { Injectable } from '@nestjs/common';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class FileGetUrlService {
  async getProfileImagesUrlFromS3(name: string) {
    const getObjectParams = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: name,
    };
    const s3 = new S3Client({
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
      region: process.env.AWS_S3_REGION,
    });
    const command = new GetObjectCommand(getObjectParams);
    const url = await getSignedUrl(s3, command, {
      expiresIn: Number(process.env.JWT_EXPIRES_IN),
    });
    return url;
  }
}
