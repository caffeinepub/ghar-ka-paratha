import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetOrderById } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { formatPrice, formatOrderStatus, getOrderStatusVariant, formatPaymentStatus, getPaymentStatusVariant } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';

export default function OrderDetailPage() {
  const navigate = useNavigate();
  const { orderId } = useParams({ from: '/customer/orders/$orderId' });
  const { data: order, isLoading, error, refetch } = useGetOrderById(orderId);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate({ to: '/orders' })} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Button>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center max-w-md">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2 text-amber-900">Unable to Load Order</h2>
            <p className="text-muted-foreground mb-6">
              We couldn't load this order. Please try again.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={() => refetch()}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              >
                Retry
              </Button>
              <Button variant="outline" onClick={() => navigate({ to: '/orders' })}>
                Back to Orders
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate({ to: '/orders' })} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Button>
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Order not found</p>
          <Button onClick={() => navigate({ to: '/orders' })}>Back to Orders</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => navigate({ to: '/orders' })} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Orders
      </Button>

      <Card className="border-amber-200">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-2xl">Order #{String(order.id)}</CardTitle>
            <div className="flex gap-2">
              <Badge variant={getOrderStatusVariant(order.status)} className="text-sm">
                {formatOrderStatus(order.status)}
              </Badge>
              <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)} className="text-sm">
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
            <h3 className="font-semibold text-lg mb-4 text-amber-900">Order Items</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => {
                const imageUrl = getMenuItemImage(item.menuItem);
                return (
                  <div key={index} className="flex gap-4 p-3 bg-amber-50 rounded-lg">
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
                      <p className="font-semibold text-amber-700 mt-1">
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
            <h3 className="font-semibold text-lg mb-3 text-amber-900">Payment Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)}>
                  {formatPaymentStatus(order.paymentReference.sessionId)}
                </Badge>
              </div>
              {order.paymentReference.sessionId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Reference</span>
                  <span className="font-mono text-xs">{order.paymentReference.sessionId.slice(0, 20)}...</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="border-t pt-4">
            <div className="flex justify-between text-xl font-bold text-amber-900">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
