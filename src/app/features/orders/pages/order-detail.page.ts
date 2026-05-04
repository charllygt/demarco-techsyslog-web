import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ProblemDetails } from '../../../core/models';
import { NotificationHubService } from '../../../core/services/notification-hub.service';
import { ButtonComponent } from '../../../shared/components/ui/button.component';
import { CardComponent } from '../../../shared/components/ui/card.component';
import { SpinnerComponent } from '../../../shared/components/ui/spinner.component';
import { CurrencyBrlPipe } from '../../../shared/pipes/currency-brl.pipe';
import { StatusChipComponent } from '../components/status-chip.component';
import { OrderView } from '../models/order.model';
import { OrdersApi } from '../services/orders.api';

@Component({
  selector: 'app-order-detail-page',
  standalone: true,
  imports: [DatePipe, RouterLink, ButtonComponent, CardComponent, SpinnerComponent, StatusChipComponent, CurrencyBrlPipe],
  template: `
    <div class="max-w-3xl mx-auto">
      @if (loading()) {
        <div class="flex justify-center py-12 text-gray-500">
          <app-spinner class="h-8 w-8" />
        </div>
      } @else if (order()) {
        @let o = order()!;
        <div class="mb-4">
          <a routerLink="/orders" class="text-sm text-primary-600 hover:underline">&larr; Voltar para pedidos</a>
        </div>

        <app-card>
          <div class="flex items-start justify-between gap-4 pb-4 border-b border-gray-200">
            <div>
              <p class="font-mono text-sm text-gray-500">{{ o.number }}</p>
              <h1 class="mt-1 text-2xl font-semibold text-gray-900">{{ o.description }}</h1>
              <div class="mt-2"><app-status-chip [status]="o.status" /></div>
            </div>
            <div class="text-right">
              <p class="text-2xl font-semibold text-gray-900">{{ o.value | currencyBrl }}</p>
              <p class="mt-1 text-xs text-gray-500">Criado em {{ o.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
          </div>

          <div class="mt-4">
            <p class="text-xs font-medium text-gray-500 uppercase mb-1">Endereço de entrega</p>
            <p class="text-sm text-gray-900">{{ o.shippingAddress.street }}, {{ o.shippingAddress.number }}</p>
            <p class="text-sm text-gray-700">{{ o.shippingAddress.neighborhood }}</p>
            <p class="text-sm text-gray-700">
              {{ o.shippingAddress.city }}/{{ o.shippingAddress.state }} — CEP {{ o.shippingAddress.cep }}
            </p>
          </div>

          @if (o.deliveredAt) {
            <div class="mt-4 rounded-lg bg-success-500/10 p-3 ring-1 ring-success-500/20">
              <p class="text-xs font-medium text-success-600">Entregue em</p>
              <p class="text-sm text-gray-900">{{ o.deliveredAt | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
          } @else {
            <div class="mt-6 flex justify-end">
              <app-button variant="primary" [loading]="registering()" (click)="registerDelivery()">
                Registrar entrega agora
              </app-button>
            </div>
          }

          @if (serverError()) {
            <div class="mt-4 rounded-lg border border-danger-500 bg-danger-50 px-3 py-2 text-sm text-danger-700">
              {{ serverError() }}
            </div>
          }
        </app-card>
      } @else {
        <p class="text-center text-sm text-gray-600 py-8">Pedido não encontrado.</p>
      }
    </div>`
})
export class OrderDetailPage implements OnInit {
  id = input.required<string>();

  private readonly api = inject(OrdersApi);
  private readonly router = inject(Router);
  private readonly hub = inject(NotificationHubService);

  protected readonly order = signal<OrderView | null>(null);
  protected readonly loading = signal(true);
  protected readonly registering = signal(false);
  protected readonly serverError = signal<string | null>(null);

  // Subscribe no constructor (injection context exigido por takeUntilDestroyed).
  constructor() {
    this.hub.incoming$
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.load());
  }

  ngOnInit(): void {
    this.load();
  }

  protected registerDelivery(): void {
    const o = this.order();
    if (!o) return;
    this.registering.set(true);
    this.serverError.set(null);
    this.api.registerDelivery(o.id, { deliveredAtUtc: new Date().toISOString() }).subscribe({
      next: () => {
        this.registering.set(false);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.registering.set(false);
        const problem = err.error as ProblemDetails | undefined;
        this.serverError.set(problem?.detail ?? 'Falha ao registrar entrega.');
      }
    });
  }

  private load(): void {
    this.loading.set(true);
    this.api.getById(this.id()).subscribe({
      next: o => {
        this.order.set(o);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
