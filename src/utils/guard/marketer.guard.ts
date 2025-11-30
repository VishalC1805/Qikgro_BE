import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class MarketerGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    if (request && request.headers && request.headers.authorization) {
      const token = request.headers.authorization.split(' ')[1];
      const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
      if (!decodedToken) {
        throw new HttpException('no Authorization token', HttpStatus.FORBIDDEN);
      }
      return decodedToken && decodedToken['role'].toLowerCase() === 'marketer';
    } else {
      return false;
    }
  }
}
