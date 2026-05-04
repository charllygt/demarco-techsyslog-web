import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProblemDetails } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/ui/button.component';
import { CardComponent } from '../../../shared/components/ui/card.component';
import { InputComponent } from '../../../shared/components/ui/input.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, CardComponent, InputComponent],
  template: `
    <div class="flex min-h-[80vh] items-center justify-center">
      <div class="w-full max-w-md">
        <app-card>
          <h1 class="text-2xl font-semibold text-gray-900 mb-1">Cadastrar</h1>
          <p class="text-sm text-gray-600 mb-6">Crie sua conta no TechsysLog.</p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <app-input formControlName="name" label="Nome completo" placeholder="João da Silva"
              [invalid]="isInvalid('name')" [errorMessage]="errorFor('name')" />
            <app-input formControlName="email" type="email" label="E-mail" placeholder="seu@email.com"
              [invalid]="isInvalid('email')" [errorMessage]="errorFor('email')" />
            <app-input formControlName="password" type="password" label="Senha" placeholder="Mínimo 8 caracteres"
              hint="Pelo menos 8 caracteres."
              [invalid]="isInvalid('password')" [errorMessage]="errorFor('password')" />

            @if (serverError()) {
              <div class="rounded-lg border border-danger-500 bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {{ serverError() }}
              </div>
            }
            @if (success()) {
              <div class="rounded-lg border border-success-500 bg-green-50 px-3 py-2 text-sm text-success-600">
                Cadastro realizado! Você será redirecionado para o login.
              </div>
            }

            <app-button type="submit" variant="primary" [loading]="loading()" class="w-full">
              <span class="w-full text-center">Cadastrar</span>
            </app-button>

            <p class="text-sm text-gray-600 text-center">
              Já tem conta? <a routerLink="/auth/login" class="text-primary-600 hover:underline">Entrar</a>
            </p>
          </form>
        </app-card>
      </div>
    </div>`
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly success = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  protected isInvalid(field: 'name' | 'email' | 'password'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  protected errorFor(field: 'name' | 'email' | 'password'): string | undefined {
    const ctrl = this.form.controls[field];
    if (!this.isInvalid(field)) return undefined;
    if (ctrl.errors?.['required']) return 'Campo obrigatório';
    if (ctrl.errors?.['email']) return 'E-mail inválido';
    if (ctrl.errors?.['minlength']) return `Mínimo ${ctrl.errors['minlength'].requiredLength} caracteres`;
    if (ctrl.errors?.['maxlength']) return `Máximo ${ctrl.errors['maxlength'].requiredLength} caracteres`;
    return 'Valor inválido';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.serverError.set(null);
    this.success.set(false);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetails | undefined;
        this.serverError.set(problem?.detail ?? 'Falha ao cadastrar.');
      }
    });
  }
}
