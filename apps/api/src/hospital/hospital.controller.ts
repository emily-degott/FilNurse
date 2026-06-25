import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { HospitalService } from './hospital.service';
import { UpdateHospitalProfileDto } from './dto/update-hospital-profile.dto';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import { CreateHospitalInquiryDto } from './dto/create-hospital-inquiry.dto';
import {
  AgencyDirectoryItem,
  HospitalMatchResponse,
  HospitalProfileResponse,
  HospitalRelationResponse,
  HospitalRequirementDetailResponse,
  HospitalRequirementResponse,
  SentHospitalInquiryResponse,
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

  // Kein Kandidaten-Such- oder Match-Endpoint im Hospital-Modul (RA-8042-
  // Pivot): Krankenhäuser sehen niemals NurseProfile-Daten direkt, jeder
  // Kontakt läuft über die Agentur als CRM-Verwalterin.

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

  // Agentur-Verzeichnis (Schritt 2/3) — KEINE Kandidaten-Profilfelder, siehe
  // HospitalService.listAgencyDirectory.
  @Get('agencies')
  listAgencyDirectory(): Promise<AgencyDirectoryItem[]> {
    return this.hospitalService.listAgencyDirectory();
  }

  @Post('inquiries')
  createInquiry(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateHospitalInquiryDto,
  ): Promise<SentHospitalInquiryResponse> {
    return this.hospitalService.createInquiry(user.id, dto);
  }

  @Get('inquiries')
  listInquiries(
    @CurrentUser() user: RequestUser,
  ): Promise<SentHospitalInquiryResponse[]> {
    return this.hospitalService.listInquiries(user.id);
  }

  @Get('relations')
  listRelations(
    @CurrentUser() user: RequestUser,
  ): Promise<HospitalRelationResponse[]> {
    return this.hospitalService.listRelations(user.id);
  }

  // RA-8042-konform: nur Status/Agentur/aggregierte Kandidatenzahl, siehe
  // HospitalService.listMatches.
  @Get('matches')
  listMatches(
    @CurrentUser() user: RequestUser,
  ): Promise<HospitalMatchResponse[]> {
    return this.hospitalService.listMatches(user.id);
  }
}
