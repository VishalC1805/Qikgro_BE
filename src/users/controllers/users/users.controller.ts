import {
  Body,
  Get,
  Controller,
  HttpException,
  HttpStatus,
  Post,
  Res,
  UsePipes,
  ValidationPipe,
  Inject,
  UseInterceptors,
  ClassSerializerInterceptor,
  Param,
  ParseIntPipe,
  Req,
  Put,
  Query,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Response, Request } from 'express';

import { JwtService } from '@nestjs/jwt';
import { CreateUserDto, VerifyOtpDto } from 'src/users/dtos/createUser.dto';
import { UsersService } from 'src/users/service/users/users.service';
import * as otpGenerator from 'otp-generator';
import { LoginUserDto } from 'src/users/dtos/loginUser.dto';
import { SerializedUser } from '../../types/index';
import { UpdateUserDto } from 'src/users/dtos/updateUser.dto';
import { UpdateUserPasswordDto } from 'src/users/dtos/passwordUpdate.dto';
import { InfluencersService } from 'src/influencers/services/influencers/influencers.service';
import { FileGetUrlService } from 'src/file-uploader/services/file-get-url/file-get-url.service';
import {
  removeTimestamp,
  removeTimestampWithoutNull,
} from 'src/utils/helpers/removeTimeStamp';
import { GmailService } from 'src/google-auth/services/gmail/gmail.service';
import { getProfileImagesUrl } from 'src/utils/helpers/getImageUrl.utils';
import { ReviewUserDto } from 'src/users/dtos/reviewUser.dto';
import { BlogCategory } from 'src/typeorm/blog.entity';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { User } from 'src/typeorm/user.entity';
enum Roles {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  Admin = 'Admin',
  Account_Manager = 'Account_Manager',
}
@ApiTags('api/users')
@Controller('api/users')
export class UsersController {
  constructor(
    @Inject('USERS_SERVICE')
    private readonly usersService: UsersService,
    private jwtService: JwtService,

    @Inject('INFLUENCER_SERVICE')
    private readonly influencerService: InfluencersService,

    @Inject('FILE_GET_SERVICES')
    private readonly fileGetUrlService: FileGetUrlService,

    @Inject('GMAIL_SERVICES')
    private readonly mailingService: GmailService,
  ) {}
  /***
   *  getAllUsers
   * this call for get all user Data,
   * @returns Users[]
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/')
  @ApiOperation({ summary: 'Get all Users' })
  @ApiResponse({
    status: 200,
    description: 'Return all Users',
    type: [User],
  })
  async getAllUsers() {
    return await this.usersService.getUsers();
  }

  /**
   *  getInfluencerById
   * this is get req, getting influencer details with influencer's id
   * @param id:
   * @returns
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/search/:id')
  async getUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SerializedUser> {
    const user = await this.usersService.findUserById(id);
    if (user) return new SerializedUser(user);
    else throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
  }

  /**
   *  getLoggedInUserProfile
   * @param :
   * @returns
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/profile')
  @UsePipes(ValidationPipe)
  async getLoggedInUserProfile(@Req() req: Request, @Res() res: Response) {
    const id = req['id'];
    const user = await this.usersService.findUserById(id);
    if (user) {
      let imageUrl;
      const userProfile =
        await this.usersService.findUserWithActiveProfilePicture(user.id);
      if (user && user.profile_picture) {
        imageUrl = user.profile_picture.find((image) => image.is_active);
        if (!imageUrl) {
          imageUrl = {
            img_name: 'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
            img_url: await getProfileImagesUrl(
              'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
            ),
          };
        }
      }
      const data = {
        ...user,
        profile_picture: imageUrl,
      };
      res.status(200).send({
        message: 'profile fetch successfully',
        user: removeTimestampWithoutNull(data),
      });
    } else throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
  }

  /***
   * createNewUser
   * this api for register new user
   * @Param CreateUserDto
   * @return access token and userDetails
   */

  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/register')
  @UsePipes(ValidationPipe)
  async createNewUser(
    @Body() createUserDto: CreateUserDto,
    @Res() res: Response,
  ) {
    try {
      const { email } = createUserDto;
      const emailExist = await this.usersService.findUserByEmail(email);
      if (emailExist) {
        throw new HttpException('email already exist', HttpStatus.CONFLICT);
      }
      if (!emailExist) {
        const otpData: { otp: string; otp_timestamp: string } =
          this.generateOTP();
        const user = await this.usersService.createUser(createUserDto, otpData);
        const token = await this.jwtService.signAsync({
          id: user.id,
          role: user.role,
        });
        const user_data = await this.usersService.findUserById(user.id);
        if (!user_data) {
          res.status(400).send({ message: 'something is wrong' });
        } else {
          const sendOtpDetails = {
            otp: otpData.otp,
            fullName: `${user_data.first_name} ${user_data.last_name}`,
            email: user_data.email,
          };
          // await this.mailingService.sendMailOtp(sendOtpDetails);
          res.status(201).send({
            message: 'OTP Sent Successfully.',
            token: {
              access_token: token,
              expiresIn: process.env.JWT_EXPIRES_IN,
            },
            user: { role: user_data.role, is_active: user_data.is_active },
          });
        }
      }
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }

  private generateOTP() {
    const otp = otpGenerator.generate(4, {
      digits: true,
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });
    const otp_timestamp: string = Date.now().toString();
    const otpCode = { otp, otp_timestamp };
    return otpCode;
  }

  @Post('review')
  async reviewUser(
    @Req() req: Request,
    @Res() res: Response,
    @Body() reviewUserDto: ReviewUserDto,
  ) {}

  /**
   *
   * @param req
   * @param updateUserPasswordDto
   * @param res
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/update-password')
  async updatePassword(
    @Req() req: Request,
    @Body() updateUserPasswordDto: UpdateUserPasswordDto,
    @Res() res: Response,
  ) {
    const id = req['id'];
    const user_password = updateUserPasswordDto.CurrentPassword;
    const user_new_password = updateUserPasswordDto.NewPassword;
    const confirm_user_new_password = updateUserPasswordDto.NewConfirmPassword;
    if (user_new_password === user_password) {
      throw new HttpException(
        'Old password not set as new password',
        HttpStatus.FORBIDDEN,
      );
    }

    if (user_new_password !== confirm_user_new_password) {
      throw new HttpException(
        'New given password not matched!',
        HttpStatus.FORBIDDEN,
      );
    }
    const userOldPassword = await this.usersService.findUserPasswordByIdWith(
      id,
    );
    if (!userOldPassword) {
      throw new HttpException('user not exist', HttpStatus.FORBIDDEN);
    } else {
      const userPasswordMatched = await bcrypt.compare(
        user_password,
        userOldPassword.user_password,
      );
      if (!userPasswordMatched) {
        throw new HttpException('wrong-password', HttpStatus.UNAUTHORIZED);
      } else if (userPasswordMatched) {
        await this.usersService.updateUserPassword(id, user_new_password);
        res.status(200).send('Password Successfully changed');
      }
    }
  }

  /**
   *
   * @param req
   * @param updateUserDto
   * @param res
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Put('/profile-update')
  async updateUserById(
    @Req() req: Request,
    @Body() updateUserDto: UpdateUserDto,
    @Res() res: Response,
  ) {
    const id = req['id'];

    try {
      const updatedUser = await this.usersService.updateUser(id, updateUserDto);
      if (updatedUser) {
        res.status(200).send({
          message: 'Profile Updated',
        });
      } else throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }

  /**
   *
   * @param req
   * @param res
   * @param verifyOtpDto
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/verify-otp')
  @UsePipes(ValidationPipe)
  async verifyOtp(
    @Req() req: Request,
    @Res() res: Response,
    @Body() verifyOtpDto: VerifyOtpDto,
  ) {
    try {
      const id = req['id'];
      const OtpData = await this.usersService.findUserWithOtp(id);
      const userData = await this.usersService.findUserById(id);

      const otp_timestamp = parseInt(OtpData.otp_timestamp, 10);
      const isOtpWithInTimeLimit = this.OtpTimValidation(otp_timestamp);
      if (!isOtpWithInTimeLimit) {
        throw new HttpException('OTP is Expired', HttpStatus.GONE);
      }
      if (OtpData.otp !== verifyOtpDto.otp) {
        throw new HttpException('OTP is incorrect', HttpStatus.UNAUTHORIZED);
      } else if (OtpData.otp === verifyOtpDto.otp && isOtpWithInTimeLimit) {
        //influencer
        if (userData.role === Roles.Influencer) {
          const influencer = await this.usersService.initializeInfluencer(
            userData,
          );
          const user = { ...userData, influencer: influencer, is_active: true };
          await this.usersService.setUserActivationStatus(user);
          res
            .status(202)
            .send({ message: 'OTP successfully verified', status: 202 });
        } else if (userData.role === Roles.Marketer) {
          const marketer = await this.usersService.initializeMarketer(userData);
          const user = { ...userData, marketer, is_active: true };
          await this.usersService.setUserActivationStatus(user);
          res.status(202).send({
            message: 'OTP successfully verified',
            status: 202,
          });
        }
        // admin
        else if (userData.role === Roles.Admin) {
          const admin = await this.usersService.initializeAdmin(userData);
          const user = { ...userData, admin, is_active: true };
          await this.usersService.setUserActivationStatus(user);
          res.status(202).send({
            message: 'OTP successfully verified',
            status: 202,
          });
        } else if (userData.role === Roles.Account_Manager) {
          const admin = await this.usersService.initializeAdmin(userData);
          const user = { ...userData, admin, is_active: true };
          await this.usersService.setUserActivationStatus(user);
          res.status(202).send({
            message: 'OTP successfully verified',
            status: 202,
          });
        } else {
          res.status(400).send({
            message: 'bad Request No Role exist',
            status: 400,
          });
        }
      }
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }

  @Post('forgot-password-otp_verify')
  async verifyOtpForForgotPassword(
    @Req() req: Request,
    @Res() res: Response,
    @Body() verifyOtpDto: VerifyOtpDto,
  ) {
    try {
      const id = req['id'];
      const OtpData = await this.usersService.findUserWithOtp(id);

      const userData = await this.usersService.findUserById(id);

      const otp_timestamp = parseInt(OtpData.otp_timestamp, 10);
      const isOtpWithInTimeLimit = this.OtpTimValidation(otp_timestamp);

      if (!isOtpWithInTimeLimit) {
        throw new HttpException('OTP is Expired', HttpStatus.GONE);
      }
      if (OtpData.otp !== verifyOtpDto.otp) {
        throw new HttpException('OTP is incorrect', HttpStatus.UNAUTHORIZED);
      } else if (OtpData.otp === verifyOtpDto.otp && isOtpWithInTimeLimit) {
        console.log('hello');
        const activatedUser = { ...userData, is_active: true };
        await this.usersService.setUserActivationStatus(activatedUser);

        const token = await this.jwtService.signAsync({
          id: userData.id,
          role: userData.role,
        });
        let imageUrl;
        const user = await this.usersService.findUserWithActiveProfilePicture(
          userData.id,
        );
        const adminRole = await this.usersService.findAdminRoleByUserId(
          userData.id,
        );
        if (user && user.profile_picture) {
          imageUrl = user.profile_picture.find((image) => image.is_active);
          if (!imageUrl) {
            imageUrl = {
              img_name: 'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
              img_url: await getProfileImagesUrl(
                'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
              ),
            };
          }
        }
        if (adminRole) {
          const data = {
            ...user,
            profile_picture: imageUrl,
            admin_role: adminRole.admin_role,
          };
          res.status(200).send({
            token: {
              access_token: token,
              expiresIn: process.env.JWT_EXPIRES_IN,
            },
            user: removeTimestampWithoutNull(data),
          });
        } else {
          const data = {
            ...user,
            profile_picture: imageUrl,
            admin_role: null,
          };
          res.status(200).send({
            token: {
              access_token: token,
              expiresIn: process.env.JWT_EXPIRES_IN,
            },
            user: removeTimestampWithoutNull(data),
          });
        }
      }
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }

  OtpTimValidation(otp_timestamp: number) {
    const currentTime: number = Date.now();
    const timeDifference: number = currentTime - otp_timestamp;
    const fifteenMinutesInMilliseconds: number = 15 * 60 * 1000;
    const boll = Math.abs(timeDifference) <= fifteenMinutesInMilliseconds;
    return boll;
  }

  @Post('/reset-otp')
  async ResetOtp(@Res() res: Response, @Req() req: Request) {
    try {
      const id = req['id'];
      if (!id)
        throw new HttpException(
          'user UNAUTHORIZED to get this route',
          HttpStatus.UNAUTHORIZED,
        );
      const user = await this.usersService.findUserById(id);
      if (user.is_active === true) {
        throw new HttpException('invalid request', HttpStatus.BAD_REQUEST);
      }
      const otpData: { otp: string; otp_timestamp: string } =
        this.generateOTP();
      await this.usersService.updateOtp(user, otpData);
      res.status(201).send({ message: 'New Otp Send to your Email' });
    } catch (error) {
      const message = error.message || 'internal server error';
      const status = error.status || 500;
      res.status(status).send({ message: message });
    }
  }

  /**
   * loginUser
   * @param res
   * @param loginUserDto
   */
  @UseInterceptors(ClassSerializerInterceptor)
  @Post('/login')
  @UsePipes(ValidationPipe)
  async loginUser(@Res() res: Response, @Body() loginUserDto: LoginUserDto) {
    try {
      const { email, password } = loginUserDto;
      const emailExist = await this.usersService.findUserByEmail(email);

      if (!emailExist) {
        throw new HttpException('email is not register', HttpStatus.NOT_FOUND);
      } else if (emailExist && emailExist.is_active === false) {
        const otpData: { otp: string; otp_timestamp: string } =
          this.generateOTP();

        const user = await this.usersService.updateOtp(emailExist, otpData);
        // const user = await this.usersService.createUser(createUserDto, otpData);
        const token = await this.jwtService.signAsync({
          id: emailExist.id,
          role: emailExist.role,
        });
        const sendOtpDetails = {
          otp: otpData.otp,
          fullName: `${emailExist.first_name} ${emailExist.last_name}`,
          email: emailExist.email,
        };
        // await this.mailingService.sendMailOtp(sendOtpDetails);
        res.status(201).send({
          message: 'OTP Sent Successfully.',
          token: {
            access_token: token,
            expiresIn: process.env.JWT_EXPIRES_IN,
          },
          user: {
            role: emailExist.role,
            is_active: emailExist.is_active,
          },
        });
      } else {
        const { user_password } =
          await this.usersService.findUserByEmailWithPassword(email);
        const userPasswordMatched = await bcrypt.compare(
          password,
          user_password,
        );
        if (!userPasswordMatched) {
          throw new HttpException('wrong-password', HttpStatus.UNAUTHORIZED);
        } else if (userPasswordMatched) {
          const token = await this.jwtService.signAsync({
            id: emailExist.id,
            role: emailExist.role,
          });
          let imageUrl;
          const user = await this.usersService.findUserWithActiveProfilePicture(
            emailExist.id,
          );
          const adminRole = await this.usersService.findAdminRoleByUserId(
            emailExist.id,
          );
          if (user && user.profile_picture) {
            imageUrl = user.profile_picture.find((image) => image.is_active);
            // if (!imageUrl) {
            //   imageUrl = {
            //     img_name: 'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
            //     img_url: await getProfileImagesUrl(
            //       'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
            //     ),
            //   };
            // }
          }
          if (adminRole) {
            const data = {
              ...user,
              profile_picture: imageUrl,
              admin_role: adminRole.admin_role,
            };
            res.status(200).send({
              token: {
                access_token: token,
                expiresIn: process.env.JWT_EXPIRES_IN,
              },
              user: removeTimestampWithoutNull(data),
            });
          } else {
            const data = {
              ...user,
              profile_picture: imageUrl,
              admin_role: null,
            };
            res.status(200).send({
              token: {
                access_token: token,
                expiresIn: process.env.JWT_EXPIRES_IN,
              },
              user: removeTimestampWithoutNull(data),
            });
          }
        }
      }
    } catch (error) {
      console.log(error);
      res.status(500).send(error);
    }
  }

  @Post('refresh/token')
  async refreshTokenAndUser(@Res() res: Response, @Req() req: Request) {
    const user_id = req['id'];
    const user = await this.usersService.findUserWithActiveProfilePicture(
      user_id,
    );
    const token = await this.jwtService.signAsync({
      id: user.id,
      role: user.role,
    });
    let imageUrl;
    if (user && user.profile_picture) {
      console.log(user.profile_picture);
      imageUrl = user.profile_picture.find((image) => image.is_active);
      if (!imageUrl) {
        imageUrl = {
          img_name: 'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
          img_url: await getProfileImagesUrl(
            'd44ad016-a24c-4f6f-9a84-d9cc9bae96b4user.png',
          ),
        };
      }
    }
    const data = {
      ...user,
      profile_picture: imageUrl,
    };
    res.status(200).send({
      token: { access_token: token, expiresIn: process.env.JWT_EXPIRES_IN },
      user: removeTimestampWithoutNull(data),
    });
  }

  @Post('/forgot-password')
  async forgotPasswordByEmail(
    @Res() res: Response,
    @Req() req: Request,
    @Body() userEmail: { email: string },
  ) {
    try {
      console.log(userEmail.email);
      const emailExist = await this.usersService.findUserByEmail(
        userEmail.email,
      );
      console.log(emailExist);
      if (!emailExist) {
        res.status(404).send({ message: 'User not find by this email' });
      } else {
        const otpData: { otp: string; otp_timestamp: string } =
          this.generateOTP();
        const user = await this.usersService.updateOtp(emailExist, otpData);
        const token = await this.jwtService.signAsync({
          id: emailExist.id,
          role: emailExist.role,
        });
        const sendOtpDetails = {
          otp: otpData.otp,
          fullName: `${emailExist.first_name} ${emailExist.last_name}`,
          email: emailExist.email,
        };
        // await this.mailingService.sendMailOtp(sendOtpDetails);
        res.status(201).send({
          message: 'OTP Sent Successfully.',
          token: {
            access_token: token,
            expiresIn: process.env.JWT_EXPIRES_IN,
          },
          user: {
            role: emailExist.role,
            is_active: emailExist.is_active,
          },
        });
      }
    } catch (error) {
      console.log(error);
      res.status(500).send({ message: 'Internal Server error' });
    }
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/profile/youtube')
  async GetYoutubeAuthDataById(@Req() req: Request, @Res() res: Response) {
    const id = req['id'];
    const user = await this.usersService.getYoutubeAuthData(id);
    if (user) {
      res.status(200).send({
        user,
      });
    } else throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
  }

  @UseInterceptors(ClassSerializerInterceptor)
  @Get('/profile-picture')
  async GetYourProfilePicture(@Req() req: Request, @Res() res: Response) {
    const id = req['id'];
    const user = await this.usersService.findProfilePictureByUserId(id);
    const imageUrl = await this.fileGetUrlService.getProfileImagesUrlFromS3(
      user.profile_picture[0].img_name,
    );
    if (user) {
      res.status(200).send({
        imageUrl,
      });
    } else throw new HttpException('User not found!', HttpStatus.NOT_FOUND);
  }

  @Get('/blogs')
  async getBlogs(
    @Req() req: Request,
    @Res() res: Response,
    @Query('search') search: string, // Use 'search' instead of 'q' for consistency
  ) {
    try {
      console.log('hello');
      let page = Number(req.query.page) || 1;
      let limit = 9;
      let category = req.query.category || 'ALL';
      let skip = (page - 1) * limit;
      // const searchString = req.query.search || '';

      if (!Object.values(BlogCategory).includes(category as BlogCategory)) {
        res.status(400).send({ message: 'Invalid category' });
        return;
      }
      if (category === BlogCategory.ALL) {
        const { totalRow, blogs } =
          await this.usersService.findBlogsWithPaginationWithoutCategory(
            skip,
            limit,
            search,
          );
        res.status(200).send({
          message: 'blog',
          data: blogs,
          totalPages: Math.ceil(totalRow / limit),
        });
      } else {
        const { totalRow, blogs } =
          await this.usersService.findBlogsWithPagination(
            skip,
            limit,
            category as BlogCategory,
            search,
          );
        res.status(200).send({
          message: 'blog',
          data: blogs,
          totalPages: Math.ceil(totalRow / limit),
        });
      }
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Get('/blog/:id')
  async getBlogById(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const blog = await this.usersService.getBlogById(id);
      console.log('blog', blog);
      res.status(200).send({ message: 'blog', blog: blog });
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }
}
