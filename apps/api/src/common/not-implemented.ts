import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Phase-1 skeleton marker: endpoint shape (route, DTOs, response type) is
 * final, business logic is intentionally not implemented yet.
 */
export function notImplemented(): never {
  throw new HttpException(
    'Not implemented yet (API skeleton — Phase 1)',
    HttpStatus.NOT_IMPLEMENTED,
  );
}
