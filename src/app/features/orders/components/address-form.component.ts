import { Component, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { EMPTY } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs/operators';
import { InputComponent } from '../../../shared/components/ui/input.component';
import { SpinnerComponent } from '../../../shared/components/ui/spinner.component';
import { CepApi } from '../services/cep.api';

@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [ReactiveFormsModule, InputComponent, SpinnerComponent],
  template: `
    <div [formGroup]="form()" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div class="sm:col-span-1">
          <label for="cep-input" class="block text-sm font-medium text-gray-700 mb-1">CEP</label>
          <input
            id="cep-input"
            type="text"
            inputmode="numeric"
            placeholder="00000-000"
            maxlength="9"
            formControlName="cep"
            (blur)="lookup()"
            class="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm
                   focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:outline-none" />
          @if (lookupError()) {
            <p class="mt-1 text-xs text-danger-600">{{ lookupError() }}</p>
          } @else {
            <p class="mt-1 text-xs text-gray-500">{{ hintText() }}</p>
          }
        </div>
        @if (lookupLoading()) {
          <div class="flex items-center gap-2 pb-2 text-sm text-gray-500">
            <app-spinner class="h-4 w-4" />
            <span>Buscando endereço...</span>
          </div>
        }
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <app-input formControlName="street" label="Logradouro" placeholder="Av. Paulista" />
        <app-input formControlName="number" label="Número" placeholder="1000" />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <app-input formControlName="neighborhood" label="Bairro" placeholder="Bela Vista" />
        <app-input formControlName="city" label="Cidade" placeholder="São Paulo" />
        <app-input formControlName="state" label="UF" placeholder="SP" />
      </div>
    </div>`
})
export class AddressFormComponent implements OnInit {
  form = input.required<FormGroup>();

  private readonly cepApi = inject(CepApi);

  protected readonly lookupLoading = signal(false);
  protected readonly lookupError = signal<string | null>(null);
  protected readonly hintText = signal<string>('Digite o CEP e saia do campo para buscar.');

  ngOnInit(): void {
    const cepCtrl = this.form().get('cep');
    if (!cepCtrl) return;

    // Auto-busca quando o CEP atinge formato completo. Para o input nativo (sem CVA custom)
    // o valueChanges dispara confiável a cada digitação.
    cepCtrl.valueChanges.pipe(
      tap((v: string | null) => {
        this.lookupError.set(null);
        const digits = (v ?? '').replace(/\D/g, '');
        if (digits.length === 0) {
          this.hintText.set('Digite o CEP e saia do campo para buscar.');
        } else if (digits.length < 8) {
          this.hintText.set(`Digite mais ${8 - digits.length} dígito(s).`);
        }
      }),
      debounceTime(500),
      distinctUntilChanged(),
      filter((v: string | null) => {
        const digits = (v ?? '').replace(/\D/g, '');
        return digits.length === 8;
      }),
      switchMap(() => this.fetchCep()),
      takeUntilDestroyed()
    ).subscribe();
  }

  // Lookup explícito ao perder foco — fallback caso auto-busca não dispare.
  protected lookup(): void {
    const cepCtrl = this.form().get('cep');
    if (!cepCtrl) return;
    const digits = (cepCtrl.value ?? '').replace(/\D/g, '');
    if (digits.length !== 8) return;
    this.fetchCep().subscribe();
  }

  private fetchCep() {
    const cepCtrl = this.form().get('cep')!;
    const digits = (cepCtrl.value ?? '').replace(/\D/g, '');

    this.lookupLoading.set(true);
    this.lookupError.set(null);

    return this.cepApi.lookup(digits).pipe(
      tap(addr => {
        this.lookupLoading.set(false);
        this.hintText.set('Endereço preenchido — você pode ajustar.');
        this.form().patchValue({
          street: addr.street,
          neighborhood: addr.neighborhood,
          city: addr.city,
          state: addr.state
        }, { emitEvent: false });
      }),
      catchError(() => {
        this.lookupLoading.set(false);
        this.lookupError.set('CEP não encontrado.');
        this.hintText.set('');
        return EMPTY;
      })
    );
  }
}
