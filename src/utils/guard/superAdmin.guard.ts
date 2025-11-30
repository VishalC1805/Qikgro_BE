import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { AdminService } from 'src/admin/services/admin/admin.service';
import { AdminRoles } from 'src/typeorm/admin/admin.entity';

@Injectable()
export class SuperAdmin implements CanActivate {
  constructor(
    @Inject('ADMIN_SERVICE')
    private readonly adminService: AdminService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (request && request.headers && request.headers.authorization) {
      const token = request.headers.authorization.split(' ')[1];
      const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
      if (!decodedToken) {
        throw new HttpException('no Authorization token', HttpStatus.FORBIDDEN);
      }
      if (decodedToken && decodedToken['role'].toLowerCase() === 'admin') {
        const user = await this.adminService.findAdminUserWithId(
          decodedToken['id'],
        );
        if (
          user &&
          user.admin &&
          user.admin.admin_role === AdminRoles.SUPER_ADMIN
        ) {
          return true;
        }
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
}
