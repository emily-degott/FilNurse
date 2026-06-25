import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AgencyService } from './agency.service';
import { CreateAgencyDto } from './dto/create-agency.dto';
import { UpdateAgencyStatusDto } from './dto/update-agency-status.dto';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { UpdateCandidateDto } from './dto/update-candidate.dto';
import { UploadCandidateDocumentDto } from './dto/upload-candidate-document.dto';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateAgencyProfileDto } from './dto/update-agency-profile.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { ProposeMatchDto } from './dto/propose-match.dto';
import { UpdateCaseStatusDto } from './dto/update-case-status.dto';
import { UpdateRecognitionDto } from './dto/update-recognition.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';
import {
  AgencyCaseResponse,
  AgencyHospitalRelationResponse,
  AgencyListItem,
  AgencyOverviewResponse,
  AgencyProfileResponse,
  AgencyResponse,
  CandidateDocumentResponse,
  CandidateResponse,
  CandidateStageProgressResponse,
  HospitalInquiryResponse,
  InvoiceResponse,
  MatchResponse,
} from './types/agency.types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../auth/jwt.strategy';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AgencyController {
  constructor(private readonly agencyService: AgencyService) {}

  @Post('agency')
  @Roles('OPERATOR')
  createAgency(@Body() dto: CreateAgencyDto): Promise<AgencyResponse> {
    return this.agencyService.createAgency(dto);
  }

  // Pflegekraft-CRM (RA-8042-Pivot): nur die eigene Agentur verwaltet ihre
  // Kandidaten, kein Pfleger-User-Account, kein direkter Hospital-Zugriff.
  // Diese statischen Routen müssen vor "agency/:id" stehen, sonst würde der
  // Wildcard-Parameter sie verschlucken.
  @Post('agency/candidates')
  @Roles('AGENCY_ADMIN')
  createCandidate(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateCandidateDto,
  ): Promise<CandidateResponse> {
    return this.agencyService.createCandidate(user.agencyId!, dto);
  }

  @Get('agency/candidates')
  @Roles('AGENCY_ADMIN')
  listCandidates(
    @CurrentUser() user: RequestUser,
  ): Promise<CandidateResponse[]> {
    return this.agencyService.listCandidates(user.agencyId!);
  }

  @Get('agency/candidates/:id')
  @Roles('AGENCY_ADMIN')
  getCandidate(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
  ): Promise<CandidateResponse> {
    return this.agencyService.getCandidate(user.agencyId!, id);
  }

  @Patch('agency/candidates/:id')
  @Roles('AGENCY_ADMIN')
  updateCandidate(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateCandidateDto,
  ): Promise<CandidateResponse> {
    return this.agencyService.updateCandidate(user.agencyId!, id, dto);
  }

  @Delete('agency/candidates/:id')
  @Roles('AGENCY_ADMIN')
  @HttpCode(204)
  deleteCandidate(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
  ): Promise<void> {
    return this.agencyService.deleteCandidate(user.agencyId!, id);
  }

  @Post('agency/candidates/:id/documents')
  @Roles('AGENCY_ADMIN')
  addCandidateDocument(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UploadCandidateDocumentDto,
  ): Promise<CandidateDocumentResponse> {
    return this.agencyService.addCandidateDocument(user.agencyId!, id, dto);
  }

  @Get('agency/candidates/:id/stage-progress')
  @Roles('AGENCY_ADMIN')
  getCandidateStageProgress(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
  ): Promise<CandidateStageProgressResponse> {
    return this.agencyService.getCandidateStageProgress(user.agencyId!, id);
  }

  @Patch('agency/candidates/:id/recognition')
  @Roles('AGENCY_ADMIN')
  updateRecognition(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateRecognitionDto,
  ): Promise<CandidateResponse> {
    return this.agencyService.updateRecognition(user.agencyId!, id, dto);
  }

  @Patch('agency/candidates/:id/visa')
  @Roles('AGENCY_ADMIN')
  updateVisa(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateVisaDto,
  ): Promise<CandidateResponse> {
    return this.agencyService.updateVisa(user.agencyId!, id, dto);
  }

  @Patch('agency/candidates/:id/language')
  @Roles('AGENCY_ADMIN')
  updateLanguage(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateLanguageDto,
  ): Promise<CandidateResponse> {
    return this.agencyService.updateLanguage(user.agencyId!, id, dto);
  }

  @Get('agency/cases')
  @Roles('AGENCY_ADMIN')
  listCases(@CurrentUser() user: RequestUser): Promise<AgencyCaseResponse[]> {
    return this.agencyService.listCases(user.agencyId!);
  }

  @Post('agency/cases')
  @Roles('AGENCY_ADMIN')
  createCase(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateCaseDto,
  ): Promise<AgencyCaseResponse> {
    return this.agencyService.createCase(user.agencyId!, dto);
  }

  @Patch('agency/cases/:id')
  @Roles('AGENCY_ADMIN')
  updateCaseStatus(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateCaseStatusDto,
  ): Promise<AgencyCaseResponse> {
    return this.agencyService.updateCaseStatus(user.agencyId!, id, dto);
  }

  // Match-System (Schritt 4) — die Agentur schlägt für einen ihrer Cases
  // eine Klinik vor, mit der bereits eine aktive Kooperation besteht.
  @Post('agency/cases/:caseId/matches')
  @Roles('AGENCY_ADMIN')
  proposeMatch(
    @CurrentUser() user: RequestUser,
    @Param('caseId') caseId: string,
    @Body() dto: ProposeMatchDto,
  ): Promise<MatchResponse> {
    return this.agencyService.proposeMatch(user.agencyId!, caseId, dto);
  }

  @Get('agency/cases/:caseId/matches')
  @Roles('AGENCY_ADMIN')
  listMatchesForCase(
    @CurrentUser() user: RequestUser,
    @Param('caseId') caseId: string,
  ): Promise<MatchResponse[]> {
    return this.agencyService.listMatchesForCase(user.agencyId!, caseId);
  }

  @Delete('agency/cases/:caseId/matches/:id')
  @Roles('AGENCY_ADMIN')
  withdrawMatch(
    @CurrentUser() user: RequestUser,
    @Param('caseId') caseId: string,
    @Param('id') id: string,
  ): Promise<MatchResponse> {
    return this.agencyService.withdrawMatch(user.agencyId!, caseId, id);
  }

  // Agentur-Profil/Invoices/Relations/Inquiries (Schritt 2) — statische
  // Routen, müssen vor "agency/:id" stehen (Wildcard-Hazard, wie bei
  // agency/candidates).
  @Get('agency/profile')
  @Roles('AGENCY_ADMIN')
  getProfile(@CurrentUser() user: RequestUser): Promise<AgencyProfileResponse> {
    return this.agencyService.getProfile(user.agencyId!);
  }

  @Patch('agency/profile')
  @Roles('AGENCY_ADMIN')
  updateProfile(
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateAgencyProfileDto,
  ): Promise<AgencyProfileResponse> {
    return this.agencyService.updateProfile(user.agencyId!, dto);
  }

  @Get('agency/invoices')
  @Roles('AGENCY_ADMIN')
  listInvoices(@CurrentUser() user: RequestUser): Promise<InvoiceResponse[]> {
    return this.agencyService.listInvoices(user.agencyId!);
  }

  @Post('agency/invoices')
  @Roles('AGENCY_ADMIN')
  createInvoice(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateInvoiceDto,
  ): Promise<InvoiceResponse> {
    return this.agencyService.createInvoice(user.agencyId!, dto);
  }

  @Patch('agency/invoices/:id')
  @Roles('AGENCY_ADMIN')
  updateInvoice(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateInvoiceDto,
  ): Promise<InvoiceResponse> {
    return this.agencyService.updateInvoiceStatus(user.agencyId!, id, dto);
  }

  @Get('agency/relations')
  @Roles('AGENCY_ADMIN')
  listRelations(
    @CurrentUser() user: RequestUser,
  ): Promise<AgencyHospitalRelationResponse[]> {
    return this.agencyService.listRelations(user.agencyId!);
  }

  @Get('agency/inquiries')
  @Roles('AGENCY_ADMIN')
  listInquiries(
    @CurrentUser() user: RequestUser,
  ): Promise<HospitalInquiryResponse[]> {
    return this.agencyService.listInquiries(user.agencyId!);
  }

  @Patch('agency/inquiries/:id')
  @Roles('AGENCY_ADMIN')
  updateInquiry(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateInquiryDto,
  ): Promise<HospitalInquiryResponse> {
    return this.agencyService.updateInquiry(user.agencyId!, id, dto);
  }

  @Get('agency/:id')
  @Roles('AGENCY_ADMIN', 'OPERATOR')
  getAgency(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<AgencyOverviewResponse> {
    return this.agencyService.getAgencyById(id, user);
  }

  @Get('operator/agencies')
  @Roles('OPERATOR')
  listAgencies(): Promise<AgencyListItem[]> {
    return this.agencyService.listAgencies();
  }

  @Patch('operator/agencies/:id/status')
  @Roles('OPERATOR')
  updateAgencyStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAgencyStatusDto,
  ): Promise<AgencyResponse> {
    return this.agencyService.updateAgencyStatus(id, dto);
  }
}
