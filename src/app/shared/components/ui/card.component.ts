import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <ng-content />
    </div>`
})
export class CardComponent {}
