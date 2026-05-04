import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/tokens/api-base-url.token';
import {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderView,
  RegisterDeliveryRequest
} from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  list(skip = 0, take = 20): Observable<OrderView[]> {
    return this.http.get<OrderView[]>(`${this.base}/orders`, { params: { skip, take } });
  }

  getById(id: string): Observable<OrderView> {
    return this.http.get<OrderView>(`${this.base}/orders/${id}`);
  }

  create(request: CreateOrderRequest): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(`${this.base}/orders`, request);
  }

  registerDelivery(orderId: string, request: RegisterDeliveryRequest): Observable<void> {
    return this.http.post<void>(`${this.base}/orders/${orderId}/deliveries`, request);
  }
}
