import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ValidateActionPipe implements PipeTransform {
  readonly allowedActions = [
    'all',
    'archive',
    'under_review',
    'active',
    'draft',
    'completed',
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
