import { useNavigate } from '@tanstack/react-router';
import { useGetAllOrders } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { formatPrice, formatOrderStatus, getOrderStatusVariant, formatPaymentStatus, getPaymentStatusVariant } from '../../utils/format';

export default function AdminOrdersPage() {
  const navigate = useNavigate();
  const { data: orders = [], isLoading } = useGetAllOrders();

  const sortedOrders = [...orders].sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">All Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No orders yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedOrders.map((order) => (
                    <TableRow key={Number(order.id)}>
                      <TableCell className="font-medium">#{String(order.id)}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {order.customer.toString().slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        {new Date(Number(order.timestamp) / 1000000).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{order.items.length}</TableCell>
                      <TableCell className="font-semibold">{formatPrice(order.total)}</TableCell>
                      <TableCell>
                        <Badge variant={getOrderStatusVariant(order.status)}>
                          {formatOrderStatus(order.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPaymentStatusVariant(order.paymentReference.sessionId)} className="text-xs">
                          {formatPaymentStatus(order.paymentReference.sessionId)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate({ to: '/admin/orders/$orderId', params: { orderId: String(order.id) } })}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
