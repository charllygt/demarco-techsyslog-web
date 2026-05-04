import { ChangeDetectorRef, Component, ElementRef, ViewChild, computed, forwardRef, inject, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  template: `
    <div class="space-y-1">
      @if (label()) {
        <label [for]="id()" class="block text-sm font-medium text-gray-700">{{ label() }}</label>
      }
      <input
        #ref
        [id]="id()"
        [type]="type()"
        [placeholder]="placeholder()"
        [disabled]="disabled"
        (input)="emit(ref.value)"
        (change)="emit(ref.value)"
        (blur)="onTouched()"
        [class]="classes()" />
      @if (hint() && !invalid()) {
        <p class="text-xs text-gray-500">{{ hint() }}</p>
      }
      @if (invalid() && errorMessage()) {
        <p class="text-xs text-danger-600">{{ errorMessage() }}</p>
      }
    </div>`
})
export class InputComponent implements ControlValueAccessor {
  id = input<string>(`input-${Math.random().toString(36).slice(2, 8)}`);
  label = input<string>();
  placeholder = input<string>('');
  type = input<'text' | 'email' | 'password' | 'number'>('text');
  hint = input<string>();
  errorMessage = input<string>();
  invalid = input(false);

  @ViewChild('ref') private ref?: ElementRef<HTMLInputElement>;

  private readonly cdr = inject(ChangeDetectorRef);

  protected disabled = false;
  protected onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly classes = computed(() => {
    const base = 'block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:bg-gray-100 disabled:cursor-not-allowed';
    return this.invalid()
      ? `${base} border-danger-500 focus:border-danger-500 focus:ring-danger-500`
      : `${base} border-gray-300 focus:border-primary-500 focus:ring-primary-500`;
  });

  // Emite direto do template-ref. Evita o pitfall de [value]+local field que pode
  // dessincronizar com o FormControl em cenários de CD.
  protected emit(value: string): void {
    this.onChange(value);
  }

  writeValue(value: string): void {
    if (this.ref) {
      this.ref.nativeElement.value = value ?? '';
    } else {
      // Antes do AfterViewInit, queue até a view estar pronta.
      queueMicrotask(() => {
        if (this.ref) {
          this.ref.nativeElement.value = value ?? '';
          this.cdr.markForCheck();
        }
      });
    }
  }
  registerOnChange(fn: (value: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }
}
