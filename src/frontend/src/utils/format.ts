import type { OrderStatus } from '../backend';

export function formatPrice(price: bigint): string {
  return `₹${Number(price)}`;
}

export function formatOrderStatus(status: OrderStatus): string {
  const statusMap: Record<string, string> = {
    new_: 'New',
    accepted: 'Accepted',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || String(status);
}

export function getOrderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    new_: 'default',
    accepted: 'secondary',
    completed: 'outline',
    cancelled: 'destructive',
  };
  return variantMap[status] || 'default';
}
