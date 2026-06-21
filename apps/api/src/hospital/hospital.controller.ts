import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { HospitalService } from './hospital.service';
import { UpdateHospitalProfileDto } from './dto/update-hospital-profile.dto';
import { CandidateFilterDto } from './dto/candidate-filter.dto';
import { UpdateMatchStatusDto } from './dto/update-match-status.dto';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import {
  CandidateSummary,
  HospitalProfileResponse,
  HospitalRequirementDetailResponse,
  HospitalRequirementResponse,
  MatchResponse,
} from './types/hospital.types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../auth/jwt.strategy';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HOSPITAL_ADMIN')
@Controller('hospital')
export class HospitalController {
  constructor(private readonly hospitalService: HospitalService) {}

  @Get('profile')
  getProfile(
    @CurrentUser() user: RequestUser,
  ): Promise<HospitalProfileResponse> {
    return this.hospitalService.getProfile(user.id);
  }

  @Put('profile')
  updateProfile(
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateHospitalProfileDto,
  ): Promise<HospitalProfileResponse> {
    return this.hospitalService.updateProfile(user.id, dto);
  }

  @Get('candidates')
  searchCandidates(
    @CurrentUser() user: RequestUser,
    @Query() filter: CandidateFilterDto,
  ): Promise<CandidateSummary[]> {
    return this.hospitalService.searchCandidates(user.id, filter);
  }

  @Post('matches/:caseId/interest')
  expressInterest(
    @CurrentUser() user: RequestUser,
    @Param('caseId') caseId: string,
  ): Promise<MatchResponse> {
    return this.hospitalService.expressInterest(user.id, caseId);
  }

  @Patch('matches/:matchId/status')
  updateMatchStatus(
    @CurrentUser() user: RequestUser,
    @Param('matchId') matchId: string,
    @Body() dto: UpdateMatchStatusDto,
  ): Promise<MatchResponse> {
    return this.hospitalService.updateMatchStatus(user.id, matchId, dto);
  }

  @Post('requirements')
  createRequirement(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateRequirementDto,
  ): Promise<HospitalRequirementResponse> {
    return this.hospitalService.createRequirement(user.id, dto);
  }

  @Get('requirements')
  listRequirements(
    @CurrentUser() user: RequestUser,
  ): Promise<HospitalRequirementResponse[]> {
    return this.hospitalService.listRequirements(user.id);
  }

  @Get('requirements/:id')
  getRequirement(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
  ): Promise<HospitalRequirementDetailResponse> {
    return this.hospitalService.getRequirement(user.id, id);
  }

  @Patch('requirements/:id')
  updateRequirement(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateRequirementDto,
  ): Promise<HospitalRequirementResponse> {
    return this.hospitalService.updateRequirement(user.id, id, dto);
  }

  // Schließt die Anforderung (Status -> closed) statt sie zu löschen — DELETE
  // ist hier der UX-Spec-Wortlaut ("Anforderung schließen"), nicht ein
  // tatsächliches Entfernen des Datensatzes (Audit-Trail bleibt erhalten).
  @Delete('requirements/:id')
  closeRequirement(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
  ): Promise<HospitalRequirementResponse> {
    return this.hospitalService.closeRequirement(user.id, id);
  }
}
