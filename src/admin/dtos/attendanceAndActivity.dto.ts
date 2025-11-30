import { IsNotEmpty, IsString } from 'class-validator';
import { ActivityType } from 'src/typeorm/activityStatus.entity';

export class AttendanceAndActivityDto {
  @IsString()
  @IsNotEmpty()
  activity_status: ActivityType;
}

