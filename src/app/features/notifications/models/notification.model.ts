export type NotificationType = 'OrderCreated' | 'DeliveryRegistered';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
}

// Payload do hub SignalR (espelha RealtimeNotificationPayload do backend)
export interface RealtimeNotificationPayload {
  notificationId: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  recipients: { value: string }[];
}
