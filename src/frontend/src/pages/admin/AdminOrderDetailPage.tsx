import { useState } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetOrderById, useUpdateOrderStatus } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { formatPrice, formatOrderStatus, getOrderStatusVariant, formatPaymentStatus, getPaymentStatusVariant } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';
import { OrderStatus } from '../../backend';
import { toast } from 'sonner';

export default function AdminOrderDetailPage() {
  const navigate = useNavigate();
  const { orderId } = useParams({ from: '/admin/admin/orders/$orderId' });
  const { data: order, isLoading } = useGetOrderById(orderId);
  const updateOrderStatus = useUpdateOrderStatus();
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  const handleStatusUpdate = async () => {
    if (!selectedStatus || !order) return;

    try {
      const statusMap: Record<string, OrderStatus> = {
        new: OrderStatus.new_,
        accepted: OrderStatus.accepted,
        completed: OrderStatus.completed,
        cancelled: OrderStatus.cancelled,
      };

      await updateOrderStatus.mutateAsync({
        orderId: order.id,
        status: statusMap[selectedStatus],
      });
      toast.success('Order status updated');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Order not found</p>
        <Button onClick={() => navigate({ to: '/admin/orders' })}>Back to Orders</Button>
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" onClick={() => navigate({ to: '/admin/orders' })} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Orders
      </Button>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-2xl">Order #{String(order.id)}</CardTitle>
              <div className="flex gap-2">
                <Badge variant={getOrderStatusVariant(order.status)}>
                  {formatOrderStatus(order.status)}
                </Badge>
                <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)}>
                  {formatPaymentStatus(order.paymentReference.sessionId)}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Placed on {new Date(Number(order.timestamp) / 1000000).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Customer</h3>
              <p className="font-mono text-sm">{order.customer.toString()}</p>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-4">Order Items</h3>
              <div className="space-y-3">
                {order.items.map((item, index) => {
                  const imageUrl = getMenuItemImage(item.menuItem);
                  return (
                    <div key={index} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={imageUrl}
                        alt={item.menuItem.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold">{item.menuItem.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {String(item.quantity)} × {formatPrice(item.menuItem.price)}
                        </p>
                        <p className="font-semibold mt-1">
                          {formatPrice(BigInt(Number(item.menuItem.price) * Number(item.quantity)))}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-3">Payment Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Status</span>
                  <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)}>
                    {formatPaymentStatus(order.paymentReference.sessionId)}
                  </Badge>
                </div>
                {order.paymentReference.sessionId && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Session ID</span>
                      <span className="font-mono text-xs">{order.paymentReference.sessionId}</span>
                    </div>
                    {order.paymentReference.userPrincipal && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Payment Principal</span>
                        <span className="font-mono text-xs">{order.paymentReference.userPrincipal}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <Separator />

            <div className="border-t pt-4">
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            <Separator />

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Update Status</h3>
              <div className="flex gap-3">
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select new status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleStatusUpdate}
                  disabled={!selectedStatus || updateOrderStatus.isPending}
                >
                  {updateOrderStatus.isPending ? 'Updating...' : 'Update'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
