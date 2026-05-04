import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/tokens/api-base-url.token';
import { CepLookupResult } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class CepApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  lookup(cep: string): Observable<CepLookupResult> {
    const normalized = cep.replace(/\D/g, '');
    return this.http.get<CepLookupResult>(`${this.base}/cep/${normalized}`);
  }
}
