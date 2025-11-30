import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  Put,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AdminService } from 'src/admin/services/admin/admin.service';
import { Response, Request } from 'express';
import { ReviewDetailDto } from 'src/admin/dtos/reviewDetails.dto';
import { Roles } from 'src/typeorm/user.entity';
import { AdminGuard } from 'src/utils/guard/admin.guard';
import {
  InfluencerAccountManagerDto,
  MarketerAccountManagerDto,
  SortConfigForMarketerDto,
} from 'src/admin/dtos/sortConfig.dto';
import { CreateEmployeeDto } from 'src/admin/dtos/createEmployee.dto';
import { AdminRoles } from 'src/typeorm/admin/admin.entity';
import * as otpGenerator from 'otp-generator';
import { SuperAdmin } from 'src/utils/guard/superAdmin.guard';
import { AM1_Admin } from 'src/utils/guard/am1.guard';
import { InfluencerReviewDto } from 'src/admin/dtos/influencerReview.dto';
import { AddressDto } from 'src/admin/dtos/address.dto';
import { SatisfactionScoreDto } from 'src/admin/dtos/SatisfactionScore.dto';
import { AppreciateMessageDto } from 'src/admin/dtos/appreciateMessage.dto';
import { AM2_Admin } from 'src/utils/guard/am2.guard';
import { FileUploaderService } from 'src/file-uploader/services/file-uploader/file-uploader.service';
import { AttendanceAndActivityDto } from 'src/admin/dtos/attendanceAndActivity.dto';
import { ActivityType } from 'src/typeorm/activityStatus.entity';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { BlogCategory } from 'src/typeorm/blog.entity';
import { UpdateAdminProfileDto } from 'src/admin/dtos/updateAdminProfile.dto';
import {
  CampaignCollabContractDto,
  CampaignInfluencerPricing,
  CampaignSizeDto,
  CompanySizeDto,
  MarketerReviewDto,
} from 'src/admin/dtos/marketerReview.dto';
import { MarketerTagDto } from '../../dtos/marketerTag.dto';
import { marketerCampaignStatus } from 'src/typeorm/marketer/campaign_collaborations_status.entity';
import {
  campaignAccountManagerDto,
  CreateFeatureNewsDto,
} from 'src/admin/dtos/assignCampaignAccountManager.dto';
import { AM3_Admin } from 'src/utils/guard/am3.guard';
import {
  ReviewHeading,
  ReviewValueForInfluencer,
  ReviewValueForMarketer,
} from 'src/typeorm/review.entity';
import { CreateAgreementDto } from 'src/admin/dtos/createAgrement.dto';
import { CampaignStatusEnum } from 'src/marketers/types';
import { NotificationService } from 'src/notifications/services/notification/notification.service';
import { NotificationsGateway } from 'src/notifications/notifications.gateway';
import { CreateNewNotificationDto } from 'src/admin/dtos/notification.dto';

@Controller('api/admin')
export class AdminController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly notificationsGateway: NotificationsGateway,

    @Inject('ADMIN_SERVICE')
    private readonly adminService: AdminService,

    @Inject('FILE_UPLOADER_SERVICE')
    private readonly fileUploaderService: FileUploaderService,
  ) {}

  @Get('/all')
  async getAllAdminData() {
    return await this.adminService.getAdmins();
  }

  @Get('/form-data/niche')
  async getNicheCategoryFormData(@Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.adminService.getNicheFormData();
      res.status(200).send({ data });
    } catch (error) {
      res.status(500).send({ message: 'internalSever error' });
    }
  }

  @Get('/role')
  async getAdminRole(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const data = await this.adminService.findAdminRoleByAdmin(user_id);
      res.status(200).send(data);
    } catch (error) {
      res.status(500).send({ message: 'Internal Server error!' });
    }
  }

  @Post('/update-profile')
  async updateAdminPersonalDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateAdminProfileDto: UpdateAdminProfileDto,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'user UNAUTHORIZED to get this route',
          HttpStatus.UNAUTHORIZED,
        );
      const admin = await this.adminService.findAdminAndBankDetailByUserId(
        user_id,
      );
      if (admin) {
        if (admin.bankDetail) {
          await this.adminService.updateAdminProfilePersonalDetail(
            updateAdminProfileDto,
            user_id,
            admin.bankDetail.id,
          );
        } else {
          await this.adminService.createAndUpdateProfilePersonalDetail(
            updateAdminProfileDto,
            user_id,
            admin.id,
          );
        }
        res.status(200).send({ message: 'Profile Update successfully' });
      } else {
        res.status(400).send({ message: 'Admin Not found' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/campaign_review_request')
  async GetAllCampaignForReviews() {
    return await this.adminService.getCampaignForReview();
  }

  @Get('/campaign_review_request/:id')
  async GetCampaignForReviewById(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'user UNAUTHORIZED to get this route',
          HttpStatus.UNAUTHORIZED,
        );
      const user = await this.adminService.findUserByIdForAdmin(user_id);
      if (
        user.role === Roles.Admin
        // || user.role === Roles.Account_Manager
      ) {
        const campaignsForReview =
          await this.adminService.getCampaignForReviewById(id);
        res.status(200).send({ data: campaignsForReview });
      }
      res.status(401).send({ message: 'UNAUTHORIZED' });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/profile_form-data')
  async getInfluencerProfileFormData(@Res() res: Response) {
    try {
      const formData = await this.adminService.getAllFromRelationalData();
      res.status(200).send(formData);
    } catch (error) {
      res.status(error.status).send({ message: error.message });
    }
  }

  @Post('/campaign_review_feedback/:id')
  @UseGuards(AM3_Admin)
  async postCampaignReview(
    @Req() req: Request,
    @Res() res: Response,
    @Body() reviewDetailDto: ReviewDetailDto,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      const user = await this.adminService.findUserByIdForAdmin(user_id);
      const isCampaignAssigned =
        await this.adminService.findCampaignIsAssignByToAM3(id, user_id);
      if (isCampaignAssigned) {
        const campaign = await this.adminService.findCampaignByIDwithReview(id);
        if (campaign.review_details.length === 0) {
          const updatedReviewDetails =
            await this.adminService.updateCampaignReviewDetails(
              campaign,
              reviewDetailDto,
              user.admin,
            );
          if (updatedReviewDetails) {
            res.status(200).send({
              data: reviewDetailDto,
            });
          }
        } else if (
          campaign.review_details &&
          campaign.review_details[0].reviewed_status ===
            reviewDetailDto.reviewed_status
        ) {
          throw new HttpException(
            `campaign review Status Already ${reviewDetailDto.reviewed_status}`,
            HttpStatus.BAD_REQUEST,
          );
        } else {
          const updatedReviewDetails =
            await this.adminService.updateCampaignReviewDetails(
              campaign,
              reviewDetailDto,
              user.admin,
            );
          if (updatedReviewDetails) {
            res.status(200).send({
              data: reviewDetailDto,
            });
          }
        }
      } else {
        res.status(401).send({ message: 'UNAUTHORIZED' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/profile')
  @UseGuards(AdminGuard)
  async getAdminProfile(@Req() req: Request, @Res() res: Response) {
    try {
      const user_id = req['id'];
      const user = await this.adminService.findUserAndAdminProfileById(user_id);
      res.status(200).send(user);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('/update-address')
  @UseGuards(AdminGuard)
  async updateAdminProfile(
    @Res() res: Response,
    @Req() req: Request,
    @Body() addressDto: AddressDto,
  ) {
    try {
      const user_id = req['id'];
      const adminAddress = await this.adminService.findAdminAddress(user_id);
      if (!adminAddress.address) {
        const addressData = await this.adminService.createAddressData(
          user_id,
          addressDto,
        );
        res.status(200).send({ message: 'Address Created' });
      } else {
        await this.adminService.updateAddressData(
          adminAddress.address.id,
          addressDto,
        );
        res.status(200).send({ message: 'Address Saved' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/influencer-table/am1')
  @UseGuards(AdminGuard)
  async GetInfluencerTableSearchData(@Res() res: Response) {
    try {
      const adminData = await this.adminService.getInfluencerTableHelper();
      const admin = adminData.map((admin) => ({
        ...admin,
        user: {
          ...admin.user,
          profile_picture:
            admin.user.profile_picture.length > 0
              ? admin.user.profile_picture.find(
                  (image) => image.is_active === true,
                )
              : null,
        },
      }));
      res.status(200).send(admin);
    } catch (error) {
      res.status(500).send({ message: 'Internal Server Error' });
    }
  }

  @Get('marketer/helper')
  @UseGuards(AdminGuard)
  async GetMarketerTableSearchData(@Req() req: Request, @Res() res: Response) {
    try {
      const marketerSearchData =
        await this.adminService.getMarketerTableHelper();
      res.status(200).send({ data: marketerSearchData });
    } catch (error) {
      res.status(500).send({ message: 'Internal Server Error' });
    }
  }

  @Get('campaign/helper')
  @UseGuards(AdminGuard)
  async getCampaignTableSearchData(@Req() req: Request, @Res() res: Response) {
    try {
      const campaignSearchData =
        await this.adminService.getCampaignTableHelper();
      res.status(200).send(campaignSearchData);
    } catch (error) {
      res.status(500).send({ message: 'Internal Server Error' });
    }
  }

  @Post('/employee_satisfaction')
  @UseGuards(AdminGuard)
  async createEmployeeSatisfaction(
    @Req() req: Request,
    @Res() res: Response,
    @Body() satisfactionScoreDto: SatisfactionScoreDto,
  ) {
    try {
      const user_id = req['id'];
      const employeeSatisfactionToday =
        await this.adminService.findSatisfactionTodayReview(user_id);
      if (employeeSatisfactionToday) {
        res.status(400).send({
          message: 'You already submitted',
        });
      } else {
        await this.adminService.createEmployeeSatisfaction(
          user_id,
          satisfactionScoreDto.satisfaction_score,
        );
        res.status(201).send({ message: 'Submitted' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('appreciate')
  @UseGuards(AdminGuard)
  async appreciateToAdmin(
    @Res() res: Response,
    @Req() req: Response,
    @Body() appreciateMessageDto: AppreciateMessageDto,
  ) {
    try {
      const user_id = req['id'];
      const appreciation = await this.adminService.createAppreciation(
        user_id,
        appreciateMessageDto,
      );
      if (appreciation) {
        res.status(201).send({ message: 'Regards successfully send' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('birthday')
  @UseGuards(AdminGuard)
  async findTodayEvent(@Res() res: Response, @Req() req: Response) {
    try {
      const findBirthdayOfAllAdmin =
        await this.adminService.findTodayBirthDay();
      res
        .status(200)
        .send({ message: 'all Birthdays', data: findBirthdayOfAllAdmin });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('post_blog')
  @UseInterceptors(FileInterceptor('file'))
  async createBlog(
    @Res() res: Response,
    @Req() req: Request,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body('title') title: string,
    @Body('content') content: string,
    @Body('category') category: BlogCategory,
  ) {
    try {
      const user_id = req['id'];
      const { originalname, buffer } = file;
      // const data = await this.fileUploaderService.upload(originalname, buffer);
      const data = {
        fileName: 'cd9ef1b1-4621-4ad0-9b14-5ac7f422a93dcampaign3.png',
      };
      // if (data.response.$metadata.httpStatusCode === 200) {
      const blogImageName = data.fileName;
      const response = await this.fileUploaderService.saveUploadedImage(
        blogImageName,
      );
      const blogImage = await this.fileUploaderService.findImageById(
        response.id,
      );
      await this.adminService.createBlog(
        blogImage,
        title,
        content,
        category,
        user_id,
      );
      res.status(201).send({ message: 'Blog Published' });

      // } else {
      //   res.status(400).send({ message: 'image not uploaded' });
      // }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('view_campaign/:id')
  async getSingleCampaignDetails(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id) {
        throw new HttpException(
          'registered user not found ',
          HttpStatus.BAD_REQUEST,
        );
      }
      const campaign = await this.adminService.getCampaignDetailsWithId(id);

      if (!campaign) {
        res.status(404).send({ message: 'Campaign Not Found' });
      } else res.status(200).send(campaign);
    } catch (error) {
      const status_code = error.status || 500;
      const status_message = error.message || 'internal server error';
      res.status(status_code).send({ message: status_message });
    }
  }

  @Post('attendance_activity')
  @UseGuards(AdminGuard)
  async attendanceAndActivity(
    @Res() res: Response,
    @Req() req: Request,
    @Body() activityDto: AttendanceAndActivityDto,
  ) {
    try {
      const user_id = req['id'];
      const adminWithAttendance = await this.adminService.findTodayAttendance(
        user_id,
      );
      if (
        activityDto.activity_status === ActivityType.ACTIVE &&
        !adminWithAttendance
      ) {
        await this.adminService.createAttendanceAndActivity(
          user_id,
          activityDto,
        );
        res.status(200).send({ message: 'Your status Active' });
      } else if (
        adminWithAttendance &&
        adminWithAttendance.attendance &&
        adminWithAttendance.attendance[0].activity_status
      ) {
        if (
          adminWithAttendance.attendance[0].activity_status[0].activity_type ===
          activityDto.activity_status
        ) {
          res.status(400).send({
            message: `your status already ${activityDto.activity_status}`,
          });
        } else {
          await this.adminService.createAttendanceActivity(
            adminWithAttendance.attendance[0],
            activityDto,
          );
          if (activityDto.activity_status === ActivityType.OFFLINE) {
            await this.adminService.updateAttendance(
              adminWithAttendance.attendance[0],
            );
            res.status(200).send({ message: `Your status offline, GoodBye..` });
          } else {
            await this.adminService.updateAttendanceActivity(
              adminWithAttendance.attendance[0].activity_status[0],
            );
            res
              .status(200)
              .send({ message: `Your status ${activityDto.activity_status}` });
          }
        }
      } else {
        res.status(400).send({ message: `Bad Request` });
      }
    } catch (error) {
      res.status(200).send(error);
    }
  }

  //Super Admin
  @Get('/am-data')
  @UseGuards(SuperAdmin)
  async getAllAccountManagerData(@Res() res: Response) {
    try {
      const amFormData = await this.adminService.findAllAccountManager();
      res.status(200).send(amFormData);
    } catch (error: any) {
      console.log(error);
      res.send({ message: 'cannot get Internal Server error', error });
    }
  }

  @Get('am1/leader-board')
  @UseGuards(SuperAdmin)
  async findAm1LeaderBoard(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];

      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const am1Data = await this.adminService.findAM1LeaderBoardTableData(
        skip,
        limit,
        4,
        2024,
      );
      res.status(200).send({ message: 'am1', data: am1Data });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('create/employee')
  @UseGuards(SuperAdmin)
  async CreateEmployeeBySuperAdmin(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createEmployeeDto: CreateEmployeeDto,
  ) {
    try {
      const user_id = req['id'];
      if (!user_id)
        throw new HttpException(
          'user UNAUTHORIZED to get this route',
          HttpStatus.UNAUTHORIZED,
        );
      const user = await this.adminService.findUserByIdForAdmin(user_id);

      if (
        user.role === Roles.Admin &&
        user.admin.admin_role === AdminRoles.SUPER_ADMIN
      ) {
        const emailExist = await this.adminService.findUserByEmail(
          createEmployeeDto.email,
        );
        if (emailExist) {
          throw new HttpException('email already exist', HttpStatus.CONFLICT);
        }

        if (!emailExist) {
          const otpData: { otp: string; otp_timestamp: string } =
            this.generateOTP();
          const user = await this.adminService.createEmployee(
            createEmployeeDto,
            otpData,
          );
          res.status(201).send({ message: 'influencer', user });
        }
      } else {
        res.status(400).send({ message: 'unauthorized user' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('/marketer/manager')
  @UseGuards(SuperAdmin)
  async UpdateMarketerAccountManager(
    @Req() req: Request,
    @Res() res: Response,
    @Body() marketerAccountManager: MarketerAccountManagerDto,
  ) {
    try {
      const userData = await this.adminService.updateAccountManagerForMarketer(
        marketerAccountManager,
      );
      res.status(200).send(userData);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/influencer')
  @UseGuards(SuperAdmin)
  async GetInfluencerGraphTable(@Req() req: Request, @Res() res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 6;
      const skip = (page - 1) * limit;

      const {
        key,
        orderBy,
        influencer_id,
        influencer_name,
        city,
        gender,
        am_id,
        state,
        niche,
      } = req.query;

      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof city === 'string' &&
          !isNaN(parseInt(city, 10)) && { city: parseInt(city, 10) }),
        ...(typeof state === 'string' && { state }),
        ...(typeof niche === 'string' &&
          !isNaN(parseInt(niche, 10)) && { niche: parseInt(niche, 10) }),
        ...(typeof influencer_id === 'string' &&
          !isNaN(parseInt(influencer_id, 10)) && {
            influencer_id: parseInt(influencer_id, 10),
          }),
        ...(typeof gender === 'string' && { gender }),
        ...(typeof am_id === 'string' &&
          !isNaN(parseInt(am_id, 10)) && { am_id: parseInt(am_id, 10) }),
        ...(typeof influencer_name === 'string' && { influencer_name }),
      } as {
        key?: string;
        orderBy?: 'ASC' | 'DESC';
        city?: number;
        am_id?: number;
        state?: string;
        niche?: number;
        influencer_id?: number;
        influencer_name?: string;
        gender?: string;
      };
      console.log('filter config', filterConfig);
      const { influencerDetails, totalCount } =
        await this.adminService.getInfluencerAllWithFilter(
          limit,
          skip,
          filterConfig,
        );
      // console.log('data22222', influencerDetails, totalCount);

      // const withAmProfile = influencerDetails.map(async (data, index) => {
      //   try {
      //     if (data.AM1 && data.AM1.user) {
      //       const amProfile = await this.adminService.findAmWithProfilePicture(
      //         data.AM1.user.id,
      //       );
      //       console.log('am profile index ', amProfile);
      //       if (amProfile && amProfile.profile_picture) {
      //         return {
      //           ...data,
      //           AM1: {
      //             ...data.AM1,
      //             user: {
      //               ...data.AM1.user,
      //               profile_picture: amProfile.profile_picture
      //                 ? amProfile.profile_picture
      //                 : null,
      //             },
      //           },
      //         };
      //       }
      //     }
      //   } catch (error) {
      //     console.error('Error fetching AM profile:', error);
      //   }
      //   return {
      //     ...data,
      //     AM1: {
      //       ...data.AM1,
      //       user: {
      //         ...data.AM1.user,
      //         profile_picture: null,
      //       },
      //     },
      //   };
      // });
      console.log('sdvbflhdjksvsvbcjkhsvcherbg');
      // const influencerData = await Promise.all(withAmProfile);

      const lastPage = Math.ceil(totalCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      if (!influencerDetails) {
        res.status(400).send({ message: 'data not found' });
      }
      res.status(200).send({
        message: 'data fetch successfully',
        influencerDetails,
        pagination,
      });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/marketer')
  @UseGuards(SuperAdmin)
  async GetMarketerGraphTable(@Req() req: Request, @Res() res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      const { key, orderBy } = req.query;
      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
      } as {
        key?: string;
        orderBy?: 'ASC' | 'DESC';
      };
      const { newMarketerData, totalCount } =
        await this.adminService.getMarketerAllWithFilter(
          filterConfig,
          limit,
          skip,
        );
      const withAmProfileData = newMarketerData.map(async (data) => {
        if (data.AM2 && data.AM2.user) {
          const amProfile = await this.adminService.findAmWithProfilePicture(
            data.AM2.user.id,
          );
          if (amProfile && amProfile.profile_picture) {
            return {
              ...data,
              user: {
                ...data.user,
                profile_picture:
                  data.user.profile_picture &&
                  data.user.profile_picture.find(
                    (profile) => profile.is_active === true,
                  ),
              },
              AM2: {
                ...data.AM2,
                user: {
                  ...data.AM2.user,
                  profile_picture:
                    amProfile.profile_picture &&
                    amProfile.profile_picture.find(
                      (profile) => profile.is_active === true,
                    ),
                },
              },
            };
          } else {
            return data;
          }
        } else {
          return data;
        }
      });
      const marketerData = await Promise.all(withAmProfileData);
      const lastPage = Math.ceil(totalCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      if (!marketerData) {
        res.status(400).send({ message: 'data not found' });
      } else {
        res.status(200).send({
          message: 'data fetch successfully',
          marketerData,
          pagination,
        });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('/campaigns')
  @UseGuards(SuperAdmin)
  async GetCampaignGraphTable(@Req() req: Request, @Res() res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 6;
      const skip = (page - 1) * limit;
      const {
        key,
        orderBy,
        campaign_id,
        am3_id,
        influencer_expected,
        campaign_name,
        niche_id,
        status,
        tentative,
        influencer_count,
      } = req.query;

      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof campaign_id === 'string' &&
          !isNaN(parseInt(campaign_id, 10)) && {
            campaign_id: parseInt(campaign_id, 10),
          }),
        ...(typeof am3_id === 'string' &&
          !isNaN(parseInt(am3_id, 10)) && { am3_id: parseInt(am3_id, 10) }),
        ...(typeof niche_id === 'string' &&
          !isNaN(parseInt(niche_id, 10)) && {
            niche_id: parseInt(niche_id, 10),
          }),
        ...(typeof status === 'string' && { status }),
        ...(typeof tentative === 'string' && { tentative }),
        ...(typeof influencer_count === 'string' && { influencer_count }),
        ...(typeof influencer_expected === 'string' && { influencer_expected }),
        ...(typeof campaign_name === 'string' && { campaign_name }),
      } as {
        key?: string;
        orderBy?: 'ASC' | 'DESC';
        campaign_id?: number;
        am3_id?: number;
        niche_id?: number;
        status?: string;
        tentative_budget?: string;
        influencer_expected?: string;
        campaign_name?: string;
      };

      const { campaignDetails, campaignCount } =
        await this.adminService.getCampaignAllWithFilter(
          limit,
          skip,
          filterConfig,
        );
      const filteredCampaignData = campaignDetails.map((campaign) => {
        if (
          campaign.campaign_product &&
          campaign.campaign_product.product_images &&
          campaign.campaign_product.product_images.length > 0
        ) {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            collaboration:
              restCampaign.collaboration.length > 0
                ? {
                    response: campaign.collaboration.length,
                    hired: campaign.collaboration.filter(
                      (collab) =>
                        collab.status === marketerCampaignStatus.HIRED,
                    ).length,
                  }
                : {},
            campaign_picture: campaign_product.product_images[0],
          };
        } else {
          const { campaign_product, ...restCampaign } = campaign;
          return {
            ...restCampaign,
            collaboration:
              restCampaign.collaboration.length > 0
                ? {
                    response: campaign.collaboration.length,
                    hired: campaign.collaboration.filter(
                      (collab) =>
                        collab.status === marketerCampaignStatus.HIRED,
                    ).length,
                  }
                : {},
            campaign_picture: null,
          };
        }
      });
      const withAmProfileData = filteredCampaignData.map(async (data) => {
        if (data.AM3 && data.AM3.user) {
          const amProfile = await this.adminService.findAmWithProfilePicture(
            data.AM3.user.id,
          );
          if (amProfile && amProfile.profile_picture) {
            return {
              ...data,
              AM3: {
                ...data.AM3,
                user: {
                  ...data.AM3.user,
                  profile_picture: amProfile.profile_picture,
                },
              },
            };
          }
          return data;
        } else {
          return data;
        }
      });

      const withAmProfileData2 = await Promise.all(withAmProfileData);
      if (!withAmProfileData2) {
        res.status(400).send('Campaign data found');
      }
      const lastPage = Math.ceil(campaignCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      res.status(200).send({
        message: 'Campaign data fetch successfully',
        campaign: withAmProfileData2,
        pagination,
      });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('/influencer/manager')
  @UseGuards(SuperAdmin)
  async UpdateInfluencerAccountManager(
    @Req() req: Request,
    @Res() res: Response,
    @Body() influencerAccountManager: InfluencerAccountManagerDto,
  ) {
    try {
      const userData =
        await this.adminService.updateAccountManagerForInfluencer(
          influencerAccountManager,
        );
      res.status(200).send(userData);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('assign-campaign-am')
  @UseGuards(SuperAdmin)
  async assignNewCampaignAccountManager(
    @Req() req: Request,
    @Res() res: Response,
    @Body() campaignAccountManagerDto: campaignAccountManagerDto,
  ) {
    try {
      const isAmAlreadyAssign =
        await this.adminService.findAssignedAmForCampaign(
          campaignAccountManagerDto,
        );

      if (!isAmAlreadyAssign) {
        const updatedCampaign =
          await this.adminService.assignCampaignAccountManager(
            campaignAccountManagerDto,
          );

        if (updatedCampaign) {
          res
            .status(200)
            .send({ message: 'Account Manager assigned successfully' });
        }
      } else {
        throw new HttpException(
          'Account manager already Assign',
          HttpStatus.BAD_REQUEST,
        );
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send({ message });
    }
  }

  @Post('feature_news/create')
  @UseGuards(SuperAdmin)
  async createFeatureNews(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createFeatureNewsDto: CreateFeatureNewsDto,
  ) {
    const adminUserId = req['id'];
    try {
      const admin = await this.adminService.findAdminByUserId(adminUserId);
      const featureNews = await this.adminService.createFeatureNews(
        createFeatureNewsDto,
        admin.id,
      );
      res.status(200).send({ message: 'New Created', featureNews });
    } catch (error) {
      res.status(400).send({ message: 'not created', e: error });
    }
  }

  // AM1
  @Post('/review/influencer')
  @UseGuards(AM1_Admin)
  async createReviewForInfluencer(
    @Res() res: Response,
    @Req() req: Request,
    @Body() influencerReviewDto: InfluencerReviewDto,
  ) {
    try {
      const influencerValues = Object.values(ReviewValueForInfluencer);
      if (!influencerValues.includes(influencerReviewDto.heading)) {
        throw new Error(
          `Invalid review heading "${influencerReviewDto.heading}" for influencer.`,
        );
      }
      const user_id = req['id'];
      const { reviewed_to, ...reviewData } = influencerReviewDto;
      const isInfluencerAssignToThisAM1 =
        await this.adminService.findAM1InfluencerById(user_id, reviewed_to);
      if (isInfluencerAssignToThisAM1) {
        const userInfluencer = await this.adminService.findUserByInfluencerId(
          reviewed_to,
        );
        if (!userInfluencer) {
          throw new HttpException('influencer not found', HttpStatus.NOT_FOUND);
        }
        const review = await this.adminService.findAM1InfluencerReview(
          user_id,
          userInfluencer && userInfluencer.user && userInfluencer.user.id,
          influencerReviewDto.heading,
        );
        if (!review && userInfluencer) {
          await this.adminService.createReview(
            user_id,
            userInfluencer.user,
            reviewData,
          );
          res.status(201).send({ message: 'Review successfully' });
        } else if (review && userInfluencer) {
          await this.adminService.updateReview(review.id, reviewData);
          res.status(200).send({ message: 'review successfully updated' });
        }
      } else {
        res.status(400).send({ message: 'Bad Request' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am1/influencer_reviews/:id')
  @UseGuards(AM1_Admin)
  async getInfluencerReviews(
    @Res() res: Response,
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      console.log('user_id', user_id);
      const reviews = await this.adminService.getAllReviewToInfluencerByAM1(
        user_id,
        id,
      );
      res.status(200).send(reviews);
    } catch (error) {
      res.status(400).send({ message: 'error fetch reviews' });
    }
  }

  @Get('am1/birthday')
  @UseGuards(AM1_Admin)
  async findInfluencerBirthday(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      const influencerBirthday =
        await this.adminService.findBirthdayOfInfluencer(user_id);
      res
        .status(200)
        .send({ message: 'All Birthday', data: influencerBirthday });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am1/influencer')
  @UseGuards(AM1_Admin)
  async GetInfluencerGraphTableByAM(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      const {
        key,
        orderBy,
        influencer_id,
        name,
        city,
        state,
        username,
        gender,
      } = req.query;
      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof influencer_id === 'string' &&
          !isNaN(parseInt(influencer_id, 10)) && {
            influencer_id: parseInt(influencer_id, 10),
          }),
        ...(typeof name === 'string' && { name }),
        ...(typeof state === 'string' && { state }),
        ...(typeof username === 'string' && { username }),
        ...(typeof city === 'string' &&
          !isNaN(parseInt(city, 10)) && {
            city: parseInt(city, 10),
          }),
        ...(typeof gender === 'string' && { gender }),
      } as {
        key?: string;
        orderBy?: 'ASC' | 'DESC';
        influencer_id?: number;
        name?: string;
        city?: number;
        state?: string;
        username?: string;
        gender?: string;
      };
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const { influencerData, influencerCount } =
        await this.adminService.getAllInfluencerBelongToManager(
          limit,
          skip,
          user_id,
          filterConfig,
        );
      const lastPage = Math.ceil(influencerCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      res.status(200).send({ influencerData, pagination });
    } catch (error) {
      res.status(500).send(error);
    }
  }

  // AM2
  @Post('am2/assign-company-size')
  @UseGuards(AM2_Admin)
  async updateCompanySize(
    @Res() res: Response,
    @Req() req: Request,
    @Body() companySizeDto: CompanySizeDto,
  ) {
    try {
      const user_id = req['id'];
      const am2 = await this.adminService.findAdminByUserId(user_id);
      const companySize = await this.adminService.findCompanySizeByCompanyId(
        companySizeDto.companyId,
      );
      if (!companySize) {
        await this.adminService.createCompanySize(companySizeDto, am2);
        res.status(200).send({ message: 'Company size Assigned to Marketer' });
      } else if (companySize) {
        await this.adminService.updateCompanySize(
          companySize.id,
          companySizeDto.size,
          am2,
        );
        res.status(200).send({ message: 'Company size Assigned to Marketer' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  //AM2
  // for marketer
  @Get('am2/birthday')
  @UseGuards(AM2_Admin)
  async findMarketerBirthday(@Res() res: Response, @Req() req: Request) {
    try {
      const user_id = req['id'];
      const marketerBirthday = await this.adminService.findBirthdayOfMarketer(
        user_id,
      );
      res.status(200).send({ message: 'All Birthday', data: marketerBirthday });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am2/marketer')
  @UseGuards(AM2_Admin)
  async GetMarketerGraphTableByAM(@Res() res: Response, @Req() req: Request) {
    const user_id = req['id'];
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const { key, orderBy, marketer_id, name, niche } = req.query;

      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof marketer_id === 'string' &&
          !isNaN(parseInt(marketer_id, 10)) && {
            marketer_id: parseInt(marketer_id, 10),
          }),
        ...(typeof name === 'string' && { name }),
        ...(typeof niche === 'string' &&
          !isNaN(parseInt(niche, 10)) && { niche: parseInt(niche, 10) }),
      } as {
        key: string;
        orderBy: 'ASC' | 'DESC';
        marketer_id?: number;
        name?: string;
        niche?: number;
      };

      const { marketersDetails, totalCount } =
        await this.adminService.getAllMarketerBelongToManager(
          limit,
          skip,
          user_id,
          filterConfig,
        );
      const marketerData = marketersDetails.map((marketer) => ({
        ...marketer,
        user: {
          ...marketer.user,
          profile_picture:
            marketer.user &&
            marketer.user.profile_picture.find(
              (image) => image.is_active === true,
            ),
        },
        campaign_count: {
          active_campaign: Math.floor(Math.random() * 3) + 1,
          completed_campaigns: Math.floor(Math.random() * 12) + 1,
        },
      }));
      const lastPage = Math.ceil(totalCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      res.status(200).send({ marketerData, pagination });
    } catch (error) {
      console.log(error);
      res.status(500).send(error);
    }
  }

  @Post('/am2/review_marketer')
  @UseGuards(AM2_Admin)
  async createReviewForMarketer(
    @Res() res: Response,
    @Req() req: Request,
    @Body() marketerReviewDto: MarketerReviewDto,
  ) {
    try {
      const marketerValues = Object.values(ReviewValueForMarketer);
      if (!marketerValues.includes(marketerReviewDto.heading)) {
        throw new Error(
          `Invalid review heading "${marketerReviewDto.heading}" for Marketer.`,
        );
      }

      const user_id = req['id'];
      const { reviewed_to, ...reviewData } = marketerReviewDto;
      const isMarketerAssignToAM2 = await this.adminService.findAM2MarketerById(
        user_id,
        reviewed_to,
      );
      if (isMarketerAssignToAM2) {
        const userMarketer = await this.adminService.findUserByMarketerId(
          reviewed_to,
        );
        if (!userMarketer) {
          throw new HttpException('influencer not found', HttpStatus.NOT_FOUND);
        }
        const review = await this.adminService.findAM2MarketerReview(
          user_id,
          userMarketer && userMarketer.user && userMarketer.user.id,
          marketerReviewDto.heading,
        );
        if (!review && userMarketer) {
          await this.adminService.createReview(
            user_id,
            userMarketer.user,
            reviewData,
          );
          res.status(201).send({ message: `Review successfully` });
        } else if (review && userMarketer) {
          await this.adminService.updateReview(review.id, reviewData);
          res.status(200).send({ message: 'review successfully updated' });
        } else {
          res.status(400).send({ message: 'Bad Request' });
        }
      } else {
        res.status(400).send({ message: 'you cannot reviews this marketer' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am2/marketer_reviews/:id')
  @UseGuards(AM2_Admin)
  async getMarketerReviews(
    @Res() res: Response,
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const user_id = req['id'];
      const reviews = await this.adminService.getAllReviewToMarketerByAM2(
        user_id,
        id,
      );
      res.status(200).send(reviews);
    } catch (error) {
      res.status(400).send({ message: 'error fetch reviews' });
    }
  }

  @Get('am2/tag/:id')
  @UseGuards(AM2_Admin)
  async getMarketerTagById(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const marketerTag = await this.adminService.findMarketerTagByMarketerId(
        id,
      );
      res.status(200).send(marketerTag);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('am2/assign-tag')
  @UseGuards(AM2_Admin)
  async assignTagToMarketer(
    @Res() res: Response,
    @Req() req: Request,
    @Body() marketerTagDto: MarketerTagDto,
  ) {
    const user_id = req['id'];
    const { tag, assign_to } = marketerTagDto;
    const admin = await this.adminService.findAdminByUserId(user_id);
    const isMarketerTagAssigned = await this.adminService.findMarketerAssignTag(
      assign_to,
    );
    if (!isMarketerTagAssigned) {
      await this.adminService.createAssignTagForMarketer(
        tag,
        admin.id,
        assign_to,
      );
      res.status(200).send({ message: 'Tag Assign to Marketer' });
    } else {
      await this.adminService.updateAssignTagForMarketer(
        tag,
        isMarketerTagAssigned.id,
        admin,
      );
      res.status(200).send({ message: 'Tag Assign To marketer' });
    }
  }

  @Get('am2/company-size/:id')
  @UseGuards(AM2_Admin)
  async GetCompanySizeById(
    @Res() res: Response,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const companySize = await this.adminService.getCompanySizeByCompanyId(id);
      res.status(200).send(companySize);
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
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

  //Am3

  @Get('am3/campaigns')
  @UseGuards(AM3_Admin)
  async GetCampaignGraphTableForAM(@Res() res: Response, @Req() req: Request) {
    try {
      const amUser_id = req['id'];
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;
      const {
        key,
        orderBy,
        campaign_id,
        influencer_expected_id,
        campaign_name,
        niche_id,
        status,
        tentative_budget,
        influencer_count,
        company_name,
      } = req.query;
      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === 'string' && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof campaign_id === 'string' &&
          !isNaN(parseInt(campaign_id, 10)) && {
            campaign_id: parseInt(campaign_id, 10),
          }),
        ...(typeof niche_id === 'string' &&
          !isNaN(parseInt(niche_id, 10)) && {
            niche_id: parseInt(niche_id, 10),
          }),
        ...(typeof status === 'string' && { status }),
        ...(typeof tentative_budget === 'string' &&
          !isNaN(parseInt(tentative_budget, 10)) && {
            tentative_budget: parseInt(tentative_budget, 10),
          }),
        ...(typeof influencer_count === 'string' && { influencer_count }),
        ...(typeof influencer_expected_id === 'string' && {
          influencer_expected: influencer_expected_id,
        }),
        ...(typeof campaign_name === 'string' && { campaign_name }),
        ...(typeof company_name === 'string' && { company_name }),
      } as {
        key?: string;
        orderBy?: 'ASC' | 'DESC';
        campaign_id?: number;
        niche_id?: number;
        status?: string;
        tentative_budget?: number;
        influencer_expected?: string;
        company_name?: string;
        campaign_name?: string;
      };
      const { campaignDetails, campaignCount } =
        await this.adminService.getCampaignAllWithFilterForAM(
          limit,
          skip,
          filterConfig,
          amUser_id,
        );
      const lastPage = Math.ceil(campaignCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      res.status(200).send({ campaignDetails, pagination });
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am3/campaign/influencer_breakdown/:id')
  @UseGuards(AM3_Admin)
  async GetCampaignInfluencerBreakdown(
    @Res() res: Response,
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 12;
      const skip = (page - 1) * limit;
      const { key, orderBy, first_name, status, collab_id } = req.query;
      const filterConfig = {
        ...(typeof key === 'string' && { key }),
        ...(typeof orderBy === `string` && {
          orderBy: orderBy as 'ASC' | 'DESC',
        }),
        ...(typeof first_name === 'string' && { first_name }),
        ...(typeof status === 'string' && { status }),
        ...(typeof collab_id === 'string' &&
          !isNaN(parseInt(collab_id, 10)) && {
            collab_id: parseInt(collab_id, 10),
          }),
      } as {
        key: string;
        orderBy: 'ASC' | 'DESC';
        first_name: string;
        status: string;
        collab_id: number;
      };
      const { collabDetails, collabCount } =
        await this.adminService.findAllCampaignCollaboration(
          id,
          limit,
          skip,
          filterConfig,
        );

      const campaignInfluencerBreakdown = await Promise.all(
        collabDetails.map(async (data) => {
          return {
            ...data,
            totalPayment:
              await this.adminService.findCampaignInfluencerInstallment(
                data.campaign.id,
                data.influencer.id,
              ),
            influencer: {
              ...data.influencer,
              user: {
                ...data.influencer.user,
                profile_picture: data.influencer.user.profile_picture
                  ? data.influencer.user.profile_picture.find(
                      (profile) => profile.is_active === true,
                    )
                  : null,
              },
            },
          };
        }),
      );
      const lastPage = Math.ceil(collabCount / limit);
      const pagination = {
        page,
        lastPage,
      };
      res.status(200).send({ campaignInfluencerBreakdown, pagination });
    } catch (error) {
      res.status(500).send(error);
    }
  }

  @Post('am3/campaignsSize')
  @UseGuards(AM3_Admin)
  async UpdateCampaignSizeByCampaignId(
    @Res() res: Response,
    @Req() req: Request,
    @Body() campaignSizeDto: CampaignSizeDto,
  ) {
    try {
      const campaign = await this.adminService.findCampaignById(
        campaignSizeDto.campaignId,
      );

      if (campaign && campaign.status === CampaignStatusEnum.under_review) {
        await this.adminService.updateCampaignSize(campaignSizeDto);
        res.status(200).send({
          message: `Campaign size successfully updated to ${campaignSizeDto.size}.`,
        });
      } else {
        res.status(200).send({
          message: `Campaign size change is not allowed because the campaign is in ${campaignSizeDto.size} status.  .`,
        });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('am3/hire_influencer/:collabId')
  @UseGuards(AM3_Admin)
  async createInfluencerHiringContract(
    @Res() res: Response,
    @Req() req: Request,
    @Param('collabId', ParseIntPipe) collabId: number,
    // @Body() campaignCollabDto: CampaignCollabContractDto,
  ) {
    try {
      const adminUser = req['id'];
      const isAdminAssignToCollabCampaign =
        await this.adminService.findAdminIsAssignToCampaign(
          adminUser,
          collabId,
        );

      if (isAdminAssignToCollabCampaign) {
        if (
          isAdminAssignToCollabCampaign.status === marketerCampaignStatus.HIRED
        ) {
          res.status(400).send({ message: 'Influencer Already Hired' });
        } else if (
          isAdminAssignToCollabCampaign.status ===
          marketerCampaignStatus.SELECTED
        ) {
          const updatedCollabStatus =
            await this.adminService.updateCollabStatusHiredById(collabId);
          if (updatedCollabStatus.affected === 1) {
            const collabDeliverablesPricing =
              await this.adminService.getAllCollabDeliverablePricing(collabId);
            let total_payable_amount = 0;
            collabDeliverablesPricing &&
              collabDeliverablesPricing.collab_pricing.map((pricing) => {
                total_payable_amount = total_payable_amount + pricing.amount;
              });
            await this.adminService.createInfluencerInstallment(
              total_payable_amount,
              collabId,
            );
            res
              .status(200)
              .send({ message: 'Influencer hired and agreement created:' });
          } else {
            res.status(400).send({ message: 'No changes made or invalid ID.' });
          }
        } else {
          res.status(400).send({
            message:
              'Influencer Not Selected or Shortlisted by campaign Marketer',
          });
        }
      } else {
        res
          .status(403)
          .send({ message: 'You are not authorized to perform this action.' });
      }
    } catch (error) {
      res.status(500).send(error);
    }
  }

  @Put('am3/update/influencer_price/:id')
  @UseGuards(AM3_Admin)
  async updateInfluencerHirePricing(
    @Res() res: Response,
    @Req() req: Request,
    @Body() campaignInfluencerPricing: CampaignInfluencerPricing,
    @Param('id', ParseIntPipe) id: number,
  ) {
    try {
      const userId = req['id'];
      const updatedPrice = await this.adminService.updateInfluencerPricing(
        campaignInfluencerPricing,
        id,
      );
      if (updatedPrice) {
        res.status(200).send({ message: 'Updated' });
      } else {
        res.status(200).send({ message: 'Cannot Updated' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am3/campaign_agreement_details/:collabId')
  @UseGuards(AM3_Admin)
  async getAgreementRawDetails(
    @Res() res: Response,
    @Req() req: Request,
    @Param('collabId', ParseIntPipe) collabId: number,
  ) {
    try {
      const isCampaignAppliedByUser = await this.adminService.getCollabStatus(
        collabId,
      );
      if (isCampaignAppliedByUser === null) {
        res.status(404).send({ message: 'campaign Collaboration Not found' });
      }
      const campaignId = isCampaignAppliedByUser.campaign.id;

      const isAgreementAlreadyCreated =
        await this.adminService.findIsAgreementCreatedForCollab(collabId);

      if (isAgreementAlreadyCreated) {
        res.status(400).send({ message: 'Collaboration already created' });
      } else {
        if (
          isCampaignAppliedByUser &&
          isCampaignAppliedByUser.status === marketerCampaignStatus.SELECTED
        ) {
          if (!isCampaignAppliedByUser.agreement) {
            await this.adminService.createAgreementForCollaborators(
              isCampaignAppliedByUser.id,
            );
          }
          if (isCampaignAppliedByUser.collab_pricing.length === 0) {
            await this.adminService.assignAllDeliverablePricing(
              campaignId,
              isCampaignAppliedByUser.id,
            );
          }
          const agreementValues =
            await this.adminService.getCampaignAgreementForInfluencer(
              campaignId,
              isCampaignAppliedByUser.id,
            );

          res.status(200).send(agreementValues);
        } else {
          res.status(400).send({
            message: 'Influencer is not selected by marketer',
          });
        }
      }
    } catch (error) {
      res.status(500).send({ message: 'Internal server error', error });
    }
  }

  @Post('am3/campaign_agreement/new')
  @UseGuards(AM3_Admin)
  async createCampaignAgreement(
    @Res() res: Response,
    @Req() req: Request,
    @Body() createAgreementDto: CreateAgreementDto,
  ) {
    try {
      const user_id = req['id'];
      const admin = await this.adminService.findAdminByUserId(user_id);
      const createCampaignAgreementValue =
        await this.adminService.updateCampaignAgreement(
          createAgreementDto,
          admin,
        );

      res.status(200).send({
        message: 'Agreement create and Sent to influencer',
      });
    } catch (error: any) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am3/payment/schedule')
  @UseGuards(AM3_Admin)
  async getAllInfluencerScheduleDetails(
    @Res() res: Response,
    @Req() req: Request,
  ) {
    try {
      const user_id = req['id'];
      const am3 = await this.adminService.findAdminByUserId(user_id);
      const paymentList =
        await this.adminService.getAllInfluencerPaymentSchedule(am3.id);
      res.status(200).send(paymentList);
    } catch (error) {
      res.status(200).send(error);
    }
  }

  @Post('am3/create/instalment/:campaignId')
  @UseGuards(AM3_Admin)
  async createCampaignPaymentInstallment(
    @Res() res: Response,
    @Req() req: Request,
    @Param('campaignId', ParseIntPipe) campaignId: number,
  ) {
    try {
      const isInstallMentCreated =
        await this.adminService.findIsCampaignInstalmentCreated(campaignId);
      if (isInstallMentCreated) {
        res
          .status(400)
          .send({ message: 'Campaign Instalment already created' });
      } else {
        const campaignAgreementPrices =
          await this.adminService.findSumOfCampaignAgreementPricesByCampaignId(
            campaignId,
          );
        const createMarketerInstalment =
          await this.adminService.createNewCampaignInstalmentForMarketer(
            campaignAgreementPrices,
          );
        if (createMarketerInstalment) {
          res.status(200).send({ message: 'Instalment Created. ' });
        } else {
          res.status(400).send({ message: 'Instalment cannot created' });
        }
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Get('am3/influencer_payment/installment/:installmentId')
  @UseGuards(AM3_Admin)
  async getInfluencerInstallmentPaymentId(
    @Req() req: Request,
    @Res() res: Response,
    @Param('installmentId', ParseIntPipe) installmentId: number,
  ) {
    const adminUser = req['id'];
    try {
      const installment =
        await this.adminService.findInfluencerInstallmentPaymentById(
          installmentId,
        );
      if (installment) {
        res.status(200).send(installment);
      } else {
        res.status(200).send({ message: 'there have no installment found' });
      }
    } catch (error) {
      const status = error.status || 500;
      const message = error.message || 'internal server error';
      res.status(status).send(message);
    }
  }

  @Post('create_broadcast_notification')
  @UseGuards(AdminGuard)
  async createNotification(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createNewNotificationDto: CreateNewNotificationDto,
  ) {
    const adminUser = req['id'];

    try {
      const allInfluencer =
        await this.adminService.findAllInfluencerByDemography(
          createNewNotificationDto.cities,
          createNewNotificationDto.niche,
          createNewNotificationDto.gender,
          createNewNotificationDto.broadCastFor,
        );
      console.log('allInfluencer', allInfluencer);
      const notificationBy = 'QIKGRO';
      const notificationDetails =
        await this.notificationService.createBroadcastNotification(
          createNewNotificationDto,
          allInfluencer,
          notificationBy,
        );
      res.status(200).send({ message: '', notificationDetails });
    } catch (error: any) {
      res.status(400).send({ message: error.message });
    }
  }
}
