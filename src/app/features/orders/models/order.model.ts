export type OrderStatus = 'Pending' | 'Delivered';

export interface AddressView {
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface OrderView {
  id: string;
  number: string;
  description: string;
  value: number;
  currency: string;
  shippingAddress: AddressView;
  status: OrderStatus;
  createdAt: string;
  deliveredAt: string | null;
}

export interface CreateOrderRequest {
  description: string;
  value: number;
  shippingAddress: {
    cep: string;
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
  };
}

export interface CreateOrderResponse {
  id: string;
  number: string;
}

export interface RegisterDeliveryRequest {
  deliveredAtUtc: string;
}

export interface CepLookupResult {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}
