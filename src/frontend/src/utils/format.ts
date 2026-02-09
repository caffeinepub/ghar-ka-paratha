import type { OrderStatus } from '../backend';

export function formatPrice(price: bigint): string {
  return `₹${Number(price)}`;
}

export function formatOrderStatus(status: OrderStatus): string {
  const statusMap: Record<string, string> = {
    new: 'New',
    accepted: 'Accepted',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || 'Unknown';
}

export function getOrderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    new: 'default',
    accepted: 'secondary',
    completed: 'default',
    cancelled: 'destructive',
  };
  return variantMap[status] || 'outline';
}

export function formatPaymentStatus(sessionId: string): string {
  if (!sessionId || sessionId === '') {
    return 'Unpaid';
  }
  return 'Paid';
}

export function getPaymentStatusVariant(sessionId: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (!sessionId || sessionId === '') {
    return 'destructive';
  }
  return 'default';
}
