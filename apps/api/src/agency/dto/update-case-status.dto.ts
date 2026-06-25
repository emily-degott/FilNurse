import { IsIn } from 'class-validator';
import { CaseStatus } from '../../../generated/prisma/client';

// CRM-Direktsetzung des Case-Status durch die eigene Agentur (Schritt 3
// Kanban-Dropdown) — bewusst kein State-Machine-Gate (anders als beim
// Operator-Endpoint mit Override-Semantik nach Backend-Spec Abschnitt 4);
// Ownership-Check erfolgt im Service.
const CASE_STATUSES: CaseStatus[] = [
  'draft',
  'submitted',
  'in_review',
  'changes_requested',
  'approved',
  'visible_to_hospitals',
  'matched',
  'placed',
  'withdrawn',
  'rejected',
];

export class UpdateCaseStatusDto {
  @IsIn(CASE_STATUSES)
  status!: CaseStatus;
}
