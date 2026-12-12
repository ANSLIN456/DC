import { authenticatedRequest } from './api';

export async function createOrder(orderPayload) {
  return authenticatedRequest('/api/orders/', {
    method: 'POST',
    body: JSON.stringify(orderPayload),
  });
}

export async function getMyOrders() {
  const data = await authenticatedRequest('/api/orders/my');
  return data.orders || [];
}

export async function getAllOrders() {
  const data = await authenticatedRequest('/api/orders/');
  return data.orders || [];
}

export async function updateOrderStatus(orderId, statusPayload) {
  return authenticatedRequest(
    `/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(statusPayload),
    }
  );
}