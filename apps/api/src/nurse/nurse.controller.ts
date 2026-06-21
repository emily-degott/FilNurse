import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { NurseService } from './nurse.service';
import { UpdateNurseProfileDto } from './dto/update-nurse-profile.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import {
  CaseStatusResponse,
  DocumentResponse,
  NurseProfileResponse,
} from './types/nurse.types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../auth/jwt.strategy';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('NURSE')
@Controller('nurse')
export class NurseController {
  constructor(private readonly nurseService: NurseService) {}

  @Get('profile')
  getProfile(@CurrentUser() user: RequestUser): Promise<NurseProfileResponse> {
    return this.nurseService.getProfile(user.id);
  }

  @Patch('profile')
  updateProfile(
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateNurseProfileDto,
  ): Promise<NurseProfileResponse> {
    return this.nurseService.updateProfile(user.id, dto);
  }

  @Post('documents')
  addDocument(
    @CurrentUser() user: RequestUser,
    @Body() dto: UploadDocumentDto,
  ): Promise<DocumentResponse> {
    return this.nurseService.addDocument(user.id, dto);
  }

  @Get('case/status')
  getCaseStatus(@CurrentUser() user: RequestUser): Promise<CaseStatusResponse> {
    return this.nurseService.getCaseStatus(user.id);
  }
}
