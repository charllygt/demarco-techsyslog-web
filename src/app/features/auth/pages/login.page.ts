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
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, CardComponent, InputComponent],
  template: `
    <div class="flex min-h-[80vh] items-center justify-center">
      <div class="w-full max-w-md">
        <app-card>
          <h1 class="text-2xl font-semibold text-gray-900 mb-1">Entrar</h1>
          <p class="text-sm text-gray-600 mb-6">Use seu e-mail e senha cadastrados.</p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <app-input
              formControlName="email"
              type="email"
              label="E-mail"
              placeholder="seu@email.com"
              [invalid]="isInvalid('email')"
              [errorMessage]="errorFor('email')" />
            <app-input
              formControlName="password"
              type="password"
              label="Senha"
              placeholder="********"
              [invalid]="isInvalid('password')"
              [errorMessage]="errorFor('password')" />

            @if (serverError()) {
              <div class="rounded-lg border border-danger-500 bg-danger-50 px-3 py-2 text-sm text-danger-700">
                {{ serverError() }}
              </div>
            }

            <app-button type="submit" variant="primary" [loading]="loading()" class="w-full">
              <span class="w-full text-center">Entrar</span>
            </app-button>

            <p class="text-sm text-gray-600 text-center">
              Não tem conta? <a routerLink="/auth/register" class="text-primary-600 hover:underline">Cadastre-se</a>
            </p>
          </form>
        </app-card>
      </div>
    </div>`
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  protected isInvalid(field: 'email' | 'password'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  protected errorFor(field: 'email' | 'password'): string | undefined {
    const ctrl = this.form.controls[field];
    if (!this.isInvalid(field)) return undefined;
    if (ctrl.errors?.['required']) return 'Campo obrigatório';
    if (ctrl.errors?.['email']) return 'E-mail inválido';
    return 'Valor inválido';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.serverError.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetails | undefined;
        this.serverError.set(problem?.detail ?? 'Falha ao autenticar.');
      }
    });
  }
}
