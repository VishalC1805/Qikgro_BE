import {
  BadRequestException,
  Controller,
  FileTypeValidator,
  HttpException,
  HttpStatus,
  Inject,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FileUploaderService } from 'src/file-uploader/services/file-uploader/file-uploader.service';
import { UsersService } from 'src/users/service/users/users.service';
import { Response, Request } from 'express';
import { MarketersService } from 'src/marketers/services/marketers/marketers.service';
import { Express } from 'express';
import { SuperAdmin } from 'src/utils/guard/superAdmin.guard';
import { AdminGuard } from 'src/utils/guard/admin.guard';

@Controller('api/images')
export class FileUploaderControllerController {
  constructor(
    private readonly fileUploaderService: FileUploaderService,

    @Inject('USERS_SERVICE')
    private readonly userServices: UsersService,

    @Inject('MARKETER_SERVICE')
    private readonly marketerService: MarketersService,
  ) {}

  @Post('/profile-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    try {
      const user_id = req['id'];
      const data = await this.fileUploaderService.upload(
        file.originalname,
        file.buffer,
      );
      if (data.response.$metadata.httpStatusCode === 200) {
        const profilePictureName = data.fileName;
        await this.userServices.uploadProfilePicture(
          user_id,
          profilePictureName,
        );
        res.status(200).send({
          message: 'profile picture Uploaded',
          statusCode: 200,
        });
      }
    } catch (error) {
      const message = error.message || 'Internal server error';
      const statusCode = error.status || 500;
      res.status(statusCode).send(message);
    }
  }

  @Post('/company-logo-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadMarketerCompanyLogo(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);

      if (marketer) {
        const data = await this.fileUploaderService.upload(
          file.originalname,
          file.buffer,
        );
        if (data.response.$metadata.httpStatusCode === 200) {
          const marketerCompanyLogo =
            await this.marketerService.findMarketerBrandImage(marketer.id);
          const profilePictureName = data.fileName;
          if (!marketerCompanyLogo) {
            await this.marketerService.uploadCompanyLogo(
              marketer.id,
              profilePictureName,
            );
            res.status(200).send({
              message: 'company Logo picture Uploaded',
              statusCode: 200,
            });
          } else if (marketerCompanyLogo) {
            await this.marketerService.updateCompanyLogo(
              profilePictureName,
              marketerCompanyLogo,
            );
            res.status(200).send({
              message: 'company Logo picture updated',
              statusCode: 200,
            });
          }
        } else {
          res.status(400).send({
            message: 'Unable to Upload Image',
            statusCode: 400,
          });
        }
      }
    } catch (error) {
      const message = error.message || 'Internal server error';
      const statusCode = error.status || 500;
      res.status(statusCode).send(message);
    }
  }

  @Post('/campaign/upload-product-image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProductImage(
    @Req() req: Request,
    @Res() res: Response,

    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'registered user not found',
          HttpStatus.BAD_REQUEST,
        );
      const marketer = await this.marketerService.findMarketerByUserId(user_id);

      if (marketer) {
        const { originalname, buffer } = file;
        const data = await this.fileUploaderService.upload(
          originalname,
          buffer,
        );

        if (data.response.$metadata.httpStatusCode === 200) {
          const productImageName = data.fileName;
          const response = await this.fileUploaderService.saveUploadedImage(
            productImageName,
          );
          res.status(200).send({
            message: 'product Image uploaded',
            statusCode: 200,
            image: response,
            fileName: originalname,
          });
        }
      } else {
        res.status(401).send({
          message: 'You are not authorized marketer to upload campaign image',
        });
      }
    } catch (error) {
      const errorCode = error.code || 500;
      const errorMessage = error.message || 'Internal Server error';
      res.status(errorCode).send({ message: errorMessage });
    }
  }

  @Post('/blog_images')
  @UseInterceptors(FilesInterceptor('files'))
  @UseGuards(AdminGuard)
  async uploadFiles(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    files: Express.Multer.File[],
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const uploadedImages = files.map(async (file) => {
        return await this.fileUploaderService.upload(
          file.originalname,
          file.buffer,
        );
      });
      res.status(200).send({
        message: `images uploaded`,
        images: uploadedImages,
      });
    } catch (error) {
      const message = error.message || 'Internal server error';
      const statusCode = error.status || 500;
      res.status(statusCode).send(message);
    }
  }

  @Post('/blog_image')
  @UseInterceptors(FileInterceptor('file'))
  @UseGuards(AdminGuard)
  async uploadBlogFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const uploadImage = await this.fileUploaderService.upload(
        file.originalname,
        file.buffer,
      );
      res.status(200).send({
        message: `images uploaded`,
        image: uploadImage.fileName,
      });
    } catch (error) {
      const message = error.message || 'Internal server error';
      const statusCode = error.status || 500;
      res.status(statusCode).send(message);
    }
  }
}
