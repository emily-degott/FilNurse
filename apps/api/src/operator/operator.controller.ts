import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OperatorService } from './operator.service';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { UpdateCaseStatusDto } from './dto/update-case-status.dto';
import { UpdateMatchStatusDto } from './dto/update-match-status.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import {
  AuditLogEntry,
  CaseStatusUpdateResponse,
  DocumentReviewResponse,
  HospitalListItem,
  ImpersonationResponse,
  InactiveUserItem,
  OperatorCaseItem,
  OperatorInvoiceItem,
  OperatorMatchItem,
  ReviewQueueItem,
  UserStatusUpdateResponse,
} from './types/operator.types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../auth/jwt.strategy';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OPERATOR')
@Controller('operator')
export class OperatorController {
  constructor(private readonly operatorService: OperatorService) {}

  @Get('review-queue')
  getReviewQueue(): Promise<ReviewQueueItem[]> {
    return this.operatorService.getReviewQueue();
  }

  @Patch('documents/:id/review')
  reviewDocument(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: ReviewDocumentDto,
  ): Promise<DocumentReviewResponse> {
    return this.operatorService.reviewDocument(id, dto, user.id);
  }

  @Patch('cases/:id/status')
  updateCaseStatus(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateCaseStatusDto,
  ): Promise<CaseStatusUpdateResponse> {
    return this.operatorService.updateCaseStatus(id, dto, user.id);
  }

  @Get('cases/:id/audit-log')
  getAuditLog(@Param('id') id: string): Promise<AuditLogEntry[]> {
    return this.operatorService.getAuditLog(id);
  }

  @Get('users/inactive')
  getInactiveUsers(@Query('days') days?: string): Promise<InactiveUserItem[]> {
    return this.operatorService.getInactiveUsers(
      days ? Number(days) : undefined,
    );
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
  ): Promise<UserStatusUpdateResponse> {
    return this.operatorService.updateUserStatus(id, dto, user.id);
  }

  @Get('hospitals')
  listHospitals(): Promise<HospitalListItem[]> {
    return this.operatorService.listHospitals();
  }

  @Get('cases')
  listCases(): Promise<OperatorCaseItem[]> {
    return this.operatorService.listCases();
  }

  @Get('invoices')
  listInvoices(): Promise<OperatorInvoiceItem[]> {
    return this.operatorService.listInvoices();
  }

  @Get('matches')
  listMatches(): Promise<OperatorMatchItem[]> {
    return this.operatorService.listMatches();
  }

  @Patch('matches/:id')
  updateMatchStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMatchStatusDto,
  ): Promise<OperatorMatchItem> {
    return this.operatorService.updateMatchStatus(id, dto);
  }

  @Post('impersonate/:userId')
  impersonate(
    @CurrentUser() user: RequestUser,
    @Param('userId') userId: string,
  ): Promise<ImpersonationResponse> {
    return this.operatorService.impersonate(userId, user.id);
  }
}
