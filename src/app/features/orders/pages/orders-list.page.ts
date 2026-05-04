import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NotificationHubService } from '../../../core/services/notification-hub.service';
import { ButtonComponent } from '../../../shared/components/ui/button.component';
import { CardComponent } from '../../../shared/components/ui/card.component';
import { SpinnerComponent } from '../../../shared/components/ui/spinner.component';
import { CurrencyBrlPipe } from '../../../shared/pipes/currency-brl.pipe';
import { StatusChipComponent } from '../components/status-chip.component';
import { OrderView } from '../models/order.model';
import { OrdersApi } from '../services/orders.api';

@Component({
  selector: 'app-orders-list-page',
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyBrlPipe, ButtonComponent, CardComponent, SpinnerComponent, StatusChipComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900">Pedidos</h1>
        <p class="text-sm text-gray-600">
          Acompanhamento de pedidos e entregas
          @if (hub.connected()) {
            <span class="ml-2 inline-flex items-center gap-1 text-xs text-success-600">
              <span class="h-1.5 w-1.5 rounded-full bg-success-500 animate-pulse"></span>
              tempo real
            </span>
          }
        </p>
      </div>
      <a routerLink="/orders/new">
        <app-button variant="primary">Novo pedido</app-button>
      </a>
    </div>

    @if (loading()) {
      <div class="flex justify-center py-12 text-gray-500">
        <app-spinner class="h-8 w-8" />
      </div>
    } @else if (orders().length === 0) {
      <app-card>
        <p class="text-center text-sm text-gray-600 py-8">
          Nenhum pedido cadastrado ainda. Clique em "Novo pedido" para começar.
        </p>
      </app-card>
    } @else {
      <div class="grid gap-3">
        @for (order of orders(); track order.id) {
          <a [routerLink]="['/orders', order.id]" class="block">
            <app-card>
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-3">
                    <span class="font-mono text-sm text-gray-700">{{ order.number }}</span>
                    <app-status-chip [status]="order.status" />
                  </div>
                  <p class="mt-1 text-base font-medium text-gray-900 truncate">{{ order.description }}</p>
                  <p class="mt-1 text-xs text-gray-500">
                    {{ order.shippingAddress.street }}, {{ order.shippingAddress.number }} —
                    {{ order.shippingAddress.city }}/{{ order.shippingAddress.state }}
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-base font-semibold text-gray-900">{{ order.value | currencyBrl }}</p>
                  <p class="mt-1 text-xs text-gray-500">{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
                </div>
              </div>
            </app-card>
          </a>
        }
      </div>
    }`
})
export class OrdersListPage implements OnInit {
  private readonly api = inject(OrdersApi);
  protected readonly hub = inject(NotificationHubService);

  protected readonly orders = signal<OrderView[]>([]);
  protected readonly loading = signal(true);

  // Subscribe ao SignalR no constructor (injection context é necessário para
  // takeUntilDestroyed() detectar o DestroyRef do componente). Em ngOnInit isso
  // falhava silenciosamente — bell atualizava (signal) mas a lista não refazia.
  constructor() {
    this.hub.incoming$
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.refresh());
  }

  ngOnInit(): void {
    this.refresh();
  }

  private refresh(): void {
    this.api.list().subscribe({
      next: list => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
