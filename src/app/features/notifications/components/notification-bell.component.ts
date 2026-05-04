import { OverlayModule } from '@angular/cdk/overlay';
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationHubService } from '../../../core/services/notification-hub.service';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [OverlayModule, DatePipe],
  template: `
    <button
      type="button"
      cdkOverlayOrigin
      #trigger="cdkOverlayOrigin"
      (click)="toggle()"
      class="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
      [attr.aria-label]="'Notificações: ' + hub.unreadCount() + ' não lidas'">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
        stroke-width="1.8" stroke="currentColor" class="h-5 w-5">
        <path stroke-linecap="round" stroke-linejoin="round"
          d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
      </svg>
      @if (hub.unreadCount() > 0) {
        <span class="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-semibold text-white">
          {{ hub.unreadCount() > 9 ? '9+' : hub.unreadCount() }}
        </span>
      }
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="trigger"
      [cdkConnectedOverlayOpen]="open()"
      [cdkConnectedOverlayHasBackdrop]="true"
      cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
      [cdkConnectedOverlayPositions]="[{
        originX: 'end', originY: 'bottom',
        overlayX: 'end', overlayY: 'top',
        offsetY: 8
      }]"
      (backdropClick)="open.set(false)"
      (detach)="open.set(false)">
      <div class="w-80 max-h-96 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
        <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <span class="text-sm font-semibold text-gray-900">Notificações</span>
          @if (hub.connected()) {
            <span class="inline-flex items-center gap-1 text-[10px] text-success-600">
              <span class="h-1.5 w-1.5 rounded-full bg-success-500"></span>Online
            </span>
          } @else {
            <span class="inline-flex items-center gap-1 text-[10px] text-gray-500">
              <span class="h-1.5 w-1.5 rounded-full bg-gray-400"></span>Offline
            </span>
          }
        </div>

        <div class="max-h-72 overflow-y-auto">
          @if (hub.items().length === 0) {
            <p class="px-4 py-6 text-center text-sm text-gray-500">Nenhuma notificação ainda.</p>
          } @else {
            @for (item of hub.items(); track item.id) {
              <button
                type="button"
                (click)="onItemClick(item.id)"
                class="block w-full text-left px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50"
                [class.bg-primary-50]="!item.readAt">
                <div class="flex items-start gap-2">
                  <span class="mt-1 h-2 w-2 shrink-0 rounded-full"
                    [class.bg-primary-500]="!item.readAt"
                    [class.bg-transparent]="item.readAt"></span>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-medium text-gray-900 truncate">{{ item.title }}</p>
                    <p class="mt-0.5 text-xs text-gray-600 line-clamp-2">{{ item.message }}</p>
                    <p class="mt-1 text-[11px] text-gray-400">{{ item.createdAt | date:'dd/MM HH:mm' }}</p>
                  </div>
                </div>
              </button>
            }
          }
        </div>
      </div>
    </ng-template>`
})
export class NotificationBellComponent {
  protected readonly hub = inject(NotificationHubService);
  private readonly router = inject(Router);

  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update(v => !v);
  }

  protected onItemClick(id: string): void {
    this.hub.markAsRead(id);
    this.open.set(false);
    this.router.navigate(['/orders']);
  }
}
