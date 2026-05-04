import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { NotificationBellComponent } from '../features/notifications/components/notification-bell.component';
import { ButtonComponent } from '../shared/components/ui/button.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, ButtonComponent, NotificationBellComponent],
  template: `
    <header class="border-b border-gray-200 bg-white">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <a routerLink="/" class="flex items-center gap-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white font-bold">T</div>
          <span class="text-lg font-semibold text-gray-900">TechsysLog</span>
        </a>
        @if (auth.isAuthenticated()) {
          <div class="flex items-center gap-2">
            <a routerLink="/orders" class="hidden sm:inline text-sm text-gray-700 hover:text-primary-600 px-3 py-1.5 rounded-md hover:bg-gray-100">
              Pedidos
            </a>
            <app-notification-bell />
            <span class="hidden sm:inline text-sm text-gray-600 ml-2">{{ auth.currentUser()?.name }}</span>
            <app-button variant="ghost" size="sm" (click)="logout()">Sair</app-button>
          </div>
        }
      </div>
    </header>`
})
export class HeaderComponent {
  protected readonly auth = inject(AuthService);

  protected logout(): void {
    this.auth.logout();
  }
}
