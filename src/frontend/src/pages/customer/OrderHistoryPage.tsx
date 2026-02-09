import { useNavigate } from '@tanstack/react-router';
import { useGetOrderHistory } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, ChevronRight, AlertCircle } from 'lucide-react';
import { formatPrice, formatOrderStatus, getOrderStatusVariant, formatPaymentStatus, getPaymentStatusVariant } from '../../utils/format';

export default function OrderHistoryPage() {
  const navigate = useNavigate();
  const { data: orders = [], isLoading, error, refetch } = useGetOrderHistory();

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold mb-2 text-amber-900">Unable to Load Orders</h2>
          <p className="text-muted-foreground mb-6">
            We couldn't load your order history. Please try again.
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => refetch()}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
            >
              Retry
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: '/' })}>
              Go to Menu
            </Button>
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
          <p className="text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
        <p className="text-muted-foreground mb-6">Start ordering to see your order history</p>
        <Button onClick={() => navigate({ to: '/' })}>Browse Menu</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Package className="w-8 h-8 text-amber-700" />
        <h1 className="text-3xl font-bold text-amber-900">My Orders</h1>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card
            key={Number(order.id)}
            className="border-amber-200 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate({ to: '/orders/$orderId', params: { orderId: String(order.id) } })}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-semibold text-lg">Order #{String(order.id)}</h3>
                    <Badge variant={getOrderStatusVariant(order.status)}>
                      {formatOrderStatus(order.status)}
                    </Badge>
                    <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)}>
                      {formatPaymentStatus(order.paymentReference.sessionId)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {new Date(Number(order.timestamp) / 1000000).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xl font-bold text-amber-700 mt-2">{formatPrice(order.total)}</p>
                </div>
                <ChevronRight className="w-6 h-6 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
