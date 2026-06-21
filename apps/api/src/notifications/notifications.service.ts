import { Injectable } from '@nestjs/common';
import { notImplemented } from '../common/not-implemented';
import { NotificationResponse } from './types/notification.types';

@Injectable()
export class NotificationsService {
  async list(_userId: string): Promise<NotificationResponse[]> {
    notImplemented();
  }

  async markRead(_userId: string, _id: string): Promise<NotificationResponse> {
    notImplemented();
  }
}
