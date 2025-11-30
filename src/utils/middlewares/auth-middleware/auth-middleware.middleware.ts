import {
  Injectable,
  NestMiddleware,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: () => void) {
    let token: string;

    if (!req.headers.authorization) {
      res.status(401);
      throw new HttpException(
        `unauthorized person The request is missing a valid 'Authorization' header}`,
        HttpStatus.UNAUTHORIZED,
      );
    }
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
      try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        if (!decodedToken) {
          throw new HttpException(
            'no Authorization token',
            HttpStatus.FORBIDDEN,
          );
        }
        req['id'] = decodedToken['id'];
        next();
      } catch (error) {
        res.status(401);
        throw new HttpException(
          `unauthorized person ${error}`,
          HttpStatus.UNAUTHORIZED,
        );
      }
    }
  }
}
