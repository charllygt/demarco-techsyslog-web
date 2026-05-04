import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpTransportType, HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { NotificationItem, RealtimeNotificationPayload } from '../../features/notifications/models/notification.model';
import { NotificationsApi } from '../../features/notifications/services/notifications.api';
import { HUB_URL } from '../tokens/api-base-url.token';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class NotificationHubService {
  private readonly hubBaseUrl = inject(HUB_URL);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly api = inject(NotificationsApi);

  private hub: HubConnection | null = null;

  // Estado reativo
  readonly items = signal<NotificationItem[]>([]);
  readonly unreadCount = computed(() => this.items().filter(n => !n.readAt).length);
  readonly connected = signal(false);

  // Stream auxiliar para componentes que querem reagir a cada nova notificação
  // (ex.: orders-list refazendo refresh).
  private readonly _incoming$ = new Subject<RealtimeNotificationPayload>();
  readonly incoming$ = this._incoming$.asObservable();

  async start(): Promise<void> {
    if (this.hub && this.hub.state !== HubConnectionState.Disconnected) return;

    const token = this.tokenStorage.readToken();
    if (!token) return;

    // Snapshot inicial via REST
    this.api.list().subscribe(items => this.items.set(items));

    this.hub = new HubConnectionBuilder()
      .withUrl(`${this.hubBaseUrl}/hubs/notifications`, {
        accessTokenFactory: () => this.tokenStorage.readToken() ?? '',
        transport: HttpTransportType.WebSockets | HttpTransportType.LongPolling
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    this.hub.on('ReceiveNotification', (payload: RealtimeNotificationPayload) => {
      const item: NotificationItem = {
        id: payload.notificationId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        createdAt: payload.createdAt,
        readAt: null
      };
      // Insere no topo (mais recente primeiro), evita duplicata por id.
      this.items.update(arr => [item, ...arr.filter(x => x.id !== item.id)]);
      this._incoming$.next(payload);
    });

    this.hub.onreconnected(() => this.connected.set(true));
    this.hub.onreconnecting(() => this.connected.set(false));
    this.hub.onclose(() => this.connected.set(false));

    try {
      await this.hub.start();
      this.connected.set(true);
    } catch (err) {
      // Falha silenciosa — backend pode estar offline; UI continua funcional via REST.
      this.connected.set(false);
      console.warn('SignalR connection failed:', err);
    }
  }

  async stop(): Promise<void> {
    this.connected.set(false);
    this.items.set([]);
    if (!this.hub) return;
    try {
      await this.hub.stop();
    } finally {
      this.hub = null;
    }
  }

  markAsRead(id: string): void {
    this.api.markAsRead(id).subscribe(() => {
      const now = new Date().toISOString();
      this.items.update(arr =>
        arr.map(n => n.id === id ? { ...n, readAt: n.readAt ?? now } : n)
      );
    });
  }

  reload(): void {
    this.api.list().subscribe(items => this.items.set(items));
  }
}
