import { Component, computed, input } from '@angular/core';
import { OrderStatus } from '../models/order.model';

@Component({
  selector: 'app-status-chip',
  standalone: true,
  template: `
    <span [class]="classes()">
      <span [class]="dotClasses()"></span>
      {{ label() }}
    </span>`
})
export class StatusChipComponent {
  status = input.required<OrderStatus>();

  protected readonly label = computed(() =>
    this.status() === 'Pending' ? 'Pendente' : 'Entregue'
  );

  protected readonly classes = computed(() => {
    const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium';
    return this.status() === 'Pending'
      ? `${base} bg-warning-500/10 text-yellow-700 ring-1 ring-warning-500/30`
      : `${base} bg-success-500/10 text-success-600 ring-1 ring-success-500/30`;
  });

  protected readonly dotClasses = computed(() => {
    const base = 'h-1.5 w-1.5 rounded-full';
    return this.status() === 'Pending'
      ? `${base} bg-warning-500`
      : `${base} bg-success-500`;
  });
}
