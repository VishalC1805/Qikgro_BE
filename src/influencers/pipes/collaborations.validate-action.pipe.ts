import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ValidateCollabsActionPipe implements PipeTransform {
  readonly allowedActions = [
    'all',
    'applied',
    'selected',
    'hired',
    'completed',
    'rejected',
  ];

  transform(value: string, metadata: ArgumentMetadata) {
    if (!this.isValidAction(value)) {
      throw new BadRequestException('Invalid action');
    }
    return value;
  }

  private isValidAction(action: string): boolean {
    return this.allowedActions.includes(action);
  }
}
