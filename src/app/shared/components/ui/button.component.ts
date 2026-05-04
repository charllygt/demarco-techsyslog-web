import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import { SpinnerComponent } from './spinner.component';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [SpinnerComponent],
  // Encapsulation None permite que utility classes Tailwind aplicadas no host
  // (ex.: <app-button class="w-full">) se propaguem visualmente para o botão.
  encapsulation: ViewEncapsulation.None,
  styles: [`
    app-button { display: inline-block; }
    app-button.block, app-button.w-full { display: block; }
    app-button.w-full > button { width: 100%; }
    app-button.block > button { width: 100%; }
  `],
  template: `
    <button [type]="type()" [disabled]="disabled() || loading()" [class]="classes()">
      @if (loading()) { <app-spinner class="mr-2 h-4 w-4" /> }
      <ng-content />
    </button>`
})
export class ButtonComponent {
  variant = input<Variant>('primary');
  size = input<Size>('md');
  type = input<'button' | 'submit'>('button');
  disabled = input(false);
  loading = input(false);

  protected readonly classes = computed(() => {
    const base = 'inline-flex items-center justify-center rounded-lg font-medium shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2';
    const sizes: Record<Size, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base'
    };
    const variants: Record<Variant, string> = {
      primary:   'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
      secondary: 'bg-white text-gray-900 ring-1 ring-gray-300 hover:bg-gray-50 focus:ring-gray-400',
      danger:    'bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500',
      ghost:     'shadow-none text-gray-700 hover:bg-gray-100'
    };
    return `${base} ${sizes[this.size()]} ${variants[this.variant()]}`;
  });
}
