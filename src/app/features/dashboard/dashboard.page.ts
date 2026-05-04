import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ButtonComponent } from '../../shared/components/ui/button.component';
import { CardComponent } from '../../shared/components/ui/card.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, ButtonComponent, CardComponent],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-900">Bem-vindo, {{ auth.currentUser()?.name }}</h1>
          <p class="text-sm text-gray-600">Painel inicial — acesse os pedidos pelo card abaixo.</p>
        </div>
        <a routerLink="/orders">
          <app-button variant="primary">Ver pedidos</app-button>
        </a>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <app-card>
          <p class="text-xs font-medium text-gray-500 uppercase">E-mail</p>
          <p class="mt-1 text-sm text-gray-900">{{ auth.currentUser()?.email }}</p>
        </app-card>
        <app-card>
          <p class="text-xs font-medium text-gray-500 uppercase">User ID</p>
          <p class="mt-1 text-sm font-mono text-gray-900 truncate">{{ auth.currentUser()?.id }}</p>
        </app-card>
        <app-card>
          <p class="text-xs font-medium text-gray-500 uppercase">Status</p>
          <p class="mt-1 text-sm text-success-600 font-medium">Autenticado</p>
        </app-card>
      </div>
    </div>`
})
export class DashboardPage {
  protected readonly auth = inject(AuthService);
}
