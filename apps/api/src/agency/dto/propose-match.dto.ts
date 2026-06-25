import { IsString } from 'class-validator';

export class ProposeMatchDto {
  @IsString()
  hospitalProfileId!: string;
}
