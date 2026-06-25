import { IsIn } from 'class-validator';
import { LanguageLevel } from '../../../generated/prisma/client';

const LANGUAGE_LEVELS: LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export class UpdateLanguageDto {
  @IsIn(LANGUAGE_LEVELS)
  languageLevel!: LanguageLevel;
}
