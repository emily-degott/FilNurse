import { Injectable } from '@nestjs/common';
import { notImplemented } from '../common/not-implemented';
import { AccountLifecycleService } from '../account/account-lifecycle.service';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { UpdateCaseStatusDto } from './dto/update-case-status.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import {
  AuditLogEntry,
  CaseStatusUpdateResponse,
  DocumentReviewResponse,
  InactiveUserItem,
  ReviewQueueItem,
  UserStatusUpdateResponse,
} from './types/operator.types';

@Injectable()
export class OperatorService {
  constructor(private readonly accountLifecycle: AccountLifecycleService) {}

  async getReviewQueue(): Promise<ReviewQueueItem[]> {
    notImplemented();
  }

  async reviewDocument(
    _documentId: string,
    _dto: ReviewDocumentDto,
  ): Promise<DocumentReviewResponse> {
    notImplemented();
  }

  async updateCaseStatus(
    _caseId: string,
    _dto: UpdateCaseStatusDto,
    _actorId: string,
  ): Promise<CaseStatusUpdateResponse> {
    notImplemented();
  }

  async getAuditLog(_caseId: string): Promise<AuditLogEntry[]> {
    notImplemented();
  }

  // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.2).
  async getInactiveUsers(days?: number): Promise<InactiveUserItem[]> {
    const users = await this.accountLifecycle.getInactiveUsers(days);
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      lastActiveAt: user.lastActiveAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    }));
  }

  // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.3).
  async updateUserStatus(
    targetUserId: string,
    dto: UpdateUserStatusDto,
    actorId: string,
  ): Promise<UserStatusUpdateResponse> {
    const user = await this.accountLifecycle.updateUserStatus(
      targetUserId,
      dto.status,
      actorId,
      dto.reason,
    );
    return {
      id: user.id,
      status: user.status,
      deletedAt: user.deletedAt?.toISOString() ?? null,
    };
  }
}
