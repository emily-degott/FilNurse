import { IsIn } from 'class-validator';

export class UpdateMatchStatusDto {
  @IsIn(['accepted', 'rejected'])
  status!: 'accepted' | 'rejected';
}
