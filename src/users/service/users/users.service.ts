import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Roles, User } from 'src/typeorm/user.entity';
import { Youtube_channel_details } from 'src/typeorm/platforms/youtube/youtube_channels.entity';
import { CreateUserDto } from 'src/users/dtos/createUser.dto';
import { UpdateUserDetails } from 'src/users/types';
import { encodedPassword } from 'src/utils/bcrypt';
import { Repository } from 'typeorm';
import { Influencer } from 'src/typeorm/influencer/influencer.entity';
import { Marketer } from 'src/typeorm/marketer/marketer.entity';
import { ImagesPicture } from 'src/typeorm/imagesPicture.entity';
import { Admin } from 'src/typeorm/admin/admin.entity';
import { Blog, BlogCategory } from 'src/typeorm/blog.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Influencer)
    private readonly influencerRepository: Repository<Influencer>,

    @InjectRepository(Marketer)
    private readonly marketerRepository: Repository<Marketer>,

    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,

    @InjectRepository(Youtube_channel_details)
    private readonly youtubeChannelRepository: Repository<Youtube_channel_details>,

    @InjectRepository(ImagesPicture)
    private readonly imagesRepository: Repository<ImagesPicture>,

    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
  ) {}
  /**
   * getUsers
   * this is for getting all users  objects
   * @returns
   */
  async getUsers() {
    return await this.userRepository.find();
  }

  /**
   * findUserByEmail
   * this service is take a argument email find user and return
   * @param email
   * @returns
   */
  async findUserByEmail(email: string) {
    return await this.userRepository.findOne({
      where: { email },
    });
  }

  // async findUserIsActive(email: string) {
  //   return await this.userRepository.findOne({
  //     where: { email, is_active: true },
  //   });
  // }
  async findUserByEmailWithPassword(email: string) {
    return await this.userRepository.findOne({
      where: { email: email },
      select: ['user_password'],
    });
  }

  async findUserPasswordByIdWith(id: number) {
    return await this.userRepository.findOne({
      where: { id },
      select: ['user_password'],
    });
  }

  /**
   * setUserActivationStatus
   * this service is take a argument email find user and return
   * @param email
   * @returns
   */
  async setUserActivationStatus(user: User) {
    return this.userRepository.save(user);
  }

  /**
   * findUserById
   * this service is take a argument id find influencer and return
   * @param id
   * @returns
   */
  async findUserById(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['profile_picture'],
      select: ['profile_picture'],
    });

    if (user && user.profile_picture && user.profile_picture.length > 0) {
      const value = user.profile_picture.forEach((image) => {
        if (image.is_active === true) {
          return image;
        }
      });
    }

    return user;
  }

  async findUserWithActiveProfilePicture(userId: number) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.profile_picture', 'profile_picture')
      .where('user.id = :userId', { userId })
      .select([
        'user.id',
        'profile_picture',
        'user.first_name',
        'user.last_name',
        'user.role',
      ])
      .getOne();

    if (!user) {
      throw new NotFoundException('user not found');
    }
    return user;
  }

  async findAdminRoleByUserId(user_id: number) {
    return await this.adminRepository.findOne({
      where: { user: { id: user_id } },
      select: ['id', 'admin_role'],
    });
  }

  async findUserWithOtp(id: number) {
    return await this.userRepository.findOne({
      where: { id },
      select: ['otp', 'otp_timestamp', 'role', 'id'],
    });
  }

  async findUserAsMarketerById(id: number) {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['marketer'],
    });
  }

  /**
   * createUser
   * this service is take a argument id find influencer and return
   * @param
   * @returns
   */
  async createUser(
    createUserDto: CreateUserDto,
    otpCode: { otp: string; otp_timestamp: string },
  ) {
    const { otp, otp_timestamp } = otpCode;
    const user_password = encodedPassword(createUserDto.user_password);
    const newUser = this.userRepository.create({
      ...createUserDto,
      user_password,
      otp,
      otp_timestamp,
    });
    return await this.userRepository.save(newUser);
  }

  //initialize Empty influencer
  async initializeInfluencer(user: User) {
    const influencer = this.influencerRepository.create({
      user: user,
    });
    return await this.influencerRepository.save(influencer);
  }

  //create relation with user influencer
  async initializeUserWithInfluencer(influencer: Influencer, user: User) {
    user.influencer = influencer;
    return await this.userRepository.save(user);
  }

  async updateOtp(user: User, otpCode: { otp: string; otp_timestamp: string }) {
    const { otp, otp_timestamp } = otpCode;
    await this.userRepository.update({ id: user.id }, { otp, otp_timestamp });
  }

  //initialize Empty Marketer
  async initializeMarketer(user: User) {
    const marketer = this.marketerRepository.create({
      user: user,
    });
    return await this.marketerRepository.save(marketer);
  }

  //initialize Empty Marketer
  async initializeAdmin(user: User) {
    const adminData = this.adminRepository.create({
      user: user,
    });
    return await this.adminRepository.save(adminData);
  }

  // update User Profile
  async updateUser(id: number, updateUserDetails: UpdateUserDetails) {
    const oldUserData = await this.findUserById(id);
    if (oldUserData) {
      return this.userRepository.update(
        { id },
        {
          first_name: updateUserDetails.first_name,
          last_name: updateUserDetails.last_name,
          gender: updateUserDetails.gender,
          dob: updateUserDetails.dob,
          contact_number: updateUserDetails.contact_number,
        },
      );
    }
  }

  async updateUserPassword(id: number, password: string) {
    const user_password = encodedPassword(password);
    if (user_password) {
      return await this.userRepository.update({ id }, { user_password });
    }
  }

  async getYoutubeAuthData(id: number) {
    const user = this.findUserById(id);
    return user;
  }

  async uploadProfilePicture(user_id, profilePictureName: string) {
    await this.imagesRepository.update(
      { userProfile: user_id },
      { is_active: false },
    );
    const ProfilePic = this.imagesRepository.create({
      img_name: profilePictureName,
      userProfile: user_id,
      is_active: true,
    });
    const profile_picture: ImagesPicture = await this.imagesRepository.save(
      ProfilePic,
    );
    const user = await this.userRepository.findOne({
      where: { id: user_id },
      relations: ['profile_picture'],
    });
    if (user) {
      user.profile_picture = [...user.profile_picture, profile_picture];
      return await this.userRepository.save(user);
    } else {
      throw new NotFoundException('User not found');
    }
  }

  async findProfilePictureByUserId(user_id: number) {
    return await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'profile_picture.img_name'])
      .leftJoin('user.profile_picture', 'profile_picture')
      .where('user.id = :userId', { userId: user_id })
      .andWhere('profile_picture.is_active = :isActive', { isActive: true })
      .getOne();
  }

  async findBlogsWithPagination(
    skip: number,
    limit: number,
    category: BlogCategory,
    searchQuery: string,
  ) {
    const blogsQuery = this.blogRepository
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.picture', 'picture')
      .where('blog.category = :category', { category: category })
      .skip(skip)
      .take(limit)
      .orderBy('blog.created_at', 'DESC')
      .select([
        'blog.id',
        'blog.title',
        'blog.status',
        'blog.likes',
        'blog.category',
        'blog.created_at',
        'picture.id',
        'picture.img_name',
        'picture.img_url',
        'picture.is_active',
      ]);
    if (searchQuery) {
      blogsQuery.andWhere('blog.title LIKE :query', {
        query: `%${searchQuery}%`,
      });
    }
    const totalRow = await blogsQuery.getCount();
    const blogs = await blogsQuery.skip(skip).take(limit).getMany();
    return { totalRow, blogs };
  }

  async findBlogsWithPaginationWithoutCategory(
    skip: number,
    limit: number,
    searchQuery: string,
  ) {
    const blogsQuery = this.blogRepository
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.picture', 'picture')
      .orderBy('blog.created_at', 'DESC')
      .select([
        'blog.id',
        'blog.title',
        'blog.status',
        'blog.likes',
        'blog.category',
        'blog.created_at',
        'picture.id',
        'picture.img_name',
        'picture.img_url',
        'picture.is_active',
      ]);
    if (searchQuery) {
      blogsQuery.where('blog.title LIKE :query', {
        query: `%${searchQuery}%`,
      });
    }
    const totalRow = await blogsQuery.getCount();
    const blogs = await blogsQuery.skip(skip).take(limit).getMany();
    return { totalRow, blogs };
  }

  async getBlogById(blog_id: number) {
    return await this.blogRepository
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.picture', 'picture')
      .where('blog.id =:blogId', { blogId: blog_id })
      .select([
        'blog.id',
        'blog.title',
        'blog.status',
        'blog.likes',
        'blog.content',
        'blog.created_at',
        'blog.category',
        'picture.id',
        'picture.img_name',
        'picture.img_url',
        'picture.is_active',
      ])
      .getOne();
  }
}
