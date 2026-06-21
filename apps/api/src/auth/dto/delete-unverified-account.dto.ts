import { IsEmail, IsString } from 'class-validator';

export class DeleteUnverifiedAccountDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}
