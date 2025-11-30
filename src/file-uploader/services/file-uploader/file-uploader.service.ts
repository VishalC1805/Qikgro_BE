import { Injectable } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { InjectRepository } from '@nestjs/typeorm';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FileUploaderService {
  private readonly s3Client = new S3Client({
    region: this.configService.get('AWS_S3_REGION'),
  });

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(ImagesPicture)
    private readonly imagesRepository: Repository<ImagesPicture>,
  ) {}

  async upload(fileName: string, file: Buffer) {
    const uniqueId = uuidv4();

    const response = await this.s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `${uniqueId}${fileName}`,
        Body: file,
      }),
    );
    return {
      fileName: `${uniqueId}${fileName}`,
      response,
    };
  }

  async uploadFiles(files: Express.Multer.File[]) {
    const uploadPromises = files.map(async (file) => {
      const uniqueId = uuidv4();

      const response = await this.s3Client.send(
        new PutObjectCommand({
          Bucket: 'qikgro-img',
          Key: `${uniqueId}${file.originalname}`,
          Body: file.buffer,
        }),
      );

      return {
        fileName: `${uniqueId}${file.originalname}`,
        response,
      };
    });

    return Promise.all(uploadPromises);
  }

  async saveUploadedImage(productImageName: string) {
    const image = this.imagesRepository.create({
      img_name: productImageName,
    });
    const uploadedImage = await this.imagesRepository.save(image);
    const picture = await this.imagesRepository.findOne({
      where: { id: uploadedImage.id },
    });
    return {
      img_name: picture.img_name,
      id: picture.id,
      img_url: picture.img_url,
    };
  }

  async findImageById(id: number) {
    return await this.imagesRepository.findOne({ where: { id } });
  }
}
