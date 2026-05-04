import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProblemDetails } from '../../../core/models';
import { ButtonComponent } from '../../../shared/components/ui/button.component';
import { CardComponent } from '../../../shared/components/ui/card.component';
import { InputComponent } from '../../../shared/components/ui/input.component';
import { AddressFormComponent } from '../components/address-form.component';
import { OrdersApi } from '../services/orders.api';

@Component({
  selector: 'app-order-create-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, CardComponent, InputComponent, AddressFormComponent],
  template: `
    <div class="max-w-3xl mx-auto">
      <div class="mb-6">
        <a routerLink="/orders" class="text-sm text-primary-600 hover:underline">&larr; Voltar para pedidos</a>
        <h1 class="mt-2 text-2xl font-semibold text-gray-900">Novo pedido</h1>
        <p class="text-sm text-gray-600">Preencha os dados do pedido e o endereço de entrega.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <app-card>
          <div class="space-y-6">
            <section>
              <h2 class="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-200">
                Dados do pedido
              </h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <app-input formControlName="description" label="Descrição"
                  placeholder="Ex: Notebook Dell XPS"
                  [invalid]="isInvalid('description')" [errorMessage]="errorFor('description')" />
                <app-input formControlName="value" type="number" label="Valor (R$)"
                  placeholder="0.00"
                  [invalid]="isInvalid('value')" [errorMessage]="errorFor('value')" />
              </div>
            </section>

            <section>
              <h2 class="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-200">
                Endereço de entrega
              </h2>
              <app-address-form [form]="addressForm" />
            </section>

            @if (serverError()) {
              <div class="rounded-lg border border-danger-500 bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {{ serverError() }}
              </div>
            }
          </div>
        </app-card>

        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <a routerLink="/orders" class="w-full sm:w-auto">
            <app-button variant="secondary" class="w-full sm:w-auto block">
              <span class="px-2">Cancelar</span>
            </app-button>
          </a>
          <app-button type="submit" variant="primary" [loading]="loading()" class="w-full sm:w-auto block">
            <span class="px-4">Criar pedido</span>
          </app-button>
        </div>
      </form>
    </div>`
})
export class OrderCreatePage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(OrdersApi);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly addressForm = this.fb.nonNullable.group({
    cep: ['', [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
    street: ['', [Validators.required]],
    number: ['', [Validators.required]],
    neighborhood: ['', [Validators.required]],
    city: ['', [Validators.required]],
    state: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]]
  });

  protected readonly form = this.fb.nonNullable.group({
    description: ['', [Validators.required]],
    value: [0, [Validators.required, Validators.min(0)]],
    shippingAddress: this.addressForm
  });

  protected isInvalid(field: 'description' | 'value'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  protected errorFor(field: 'description' | 'value'): string | undefined {
    const ctrl = this.form.controls[field];
    if (!this.isInvalid(field)) return undefined;
    if (ctrl.errors?.['required']) return 'Campo obrigatório';
    if (ctrl.errors?.['min']) return 'Deve ser >= 0';
    return 'Valor inválido';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.serverError.set(null);
    const v = this.form.getRawValue();
    this.api.create({
      description: v.description,
      value: Number(v.value),
      shippingAddress: {
        cep: v.shippingAddress.cep.replace(/\D/g, ''),
        street: v.shippingAddress.street,
        number: v.shippingAddress.number,
        neighborhood: v.shippingAddress.neighborhood,
        city: v.shippingAddress.city,
        state: v.shippingAddress.state.toUpperCase()
      }
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/orders']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetails | undefined;
        this.serverError.set(problem?.detail ?? 'Falha ao criar pedido.');
      }
    });
  }
}
