import { useEffect, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useGetStripeSessionStatus, usePlaceOrder } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import type { PaymentReference } from '../../backend';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/customer/payment-success' });
  const [sessionId, setSessionId] = useState<string>('');
  const [orderCreated, setOrderCreated] = useState(false);
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [error, setError] = useState<string>('');

  const { data: sessionStatus, isLoading: statusLoading, error: statusError } = useGetStripeSessionStatus(sessionId);
  const placeOrder = usePlaceOrder();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const sessionIdFromUrl = urlParams.get('session_id');
    const sessionIdFromStorage = sessionStorage.getItem('stripe_session_id');
    
    const finalSessionId = sessionIdFromUrl || sessionIdFromStorage || '';
    
    if (finalSessionId) {
      setSessionId(finalSessionId);
    } else {
      setError('Payment session not found. Please try again.');
    }
  }, []);

  useEffect(() => {
    if (!sessionStatus || orderCreated) return;

    const createOrder = async () => {
      if (sessionStatus.__kind__ === 'completed') {
        try {
          const paymentReference: PaymentReference = {
            sessionId: sessionId,
            stripeResponse: sessionStatus.completed.response,
            userPrincipal: sessionStatus.completed.userPrincipal,
          };

          const newOrderId = await placeOrder.mutateAsync(paymentReference);
          setOrderId(newOrderId);
          setOrderCreated(true);
          sessionStorage.removeItem('stripe_session_id');
        } catch (error: any) {
          console.error('Order creation error:', error);
          setError('Payment successful, but failed to create order. Please contact support.');
        }
      } else if (sessionStatus.__kind__ === 'failed') {
        setError(sessionStatus.failed.error || 'Payment verification failed');
      }
    };

    createOrder();
  }, [sessionStatus, orderCreated, sessionId, placeOrder]);

  if (!sessionId || error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full border-red-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <CardTitle className="text-2xl">Payment Error</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              {error || 'Unable to verify payment. Please try again.'}
            </p>
            <Button
              className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              onClick={() => navigate({ to: '/cart' })}
            >
              Return to Cart
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (statusLoading || !orderCreated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-amber-600" />
            <h2 className="text-xl font-semibold mb-2">Processing Your Order</h2>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment and create your order...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (statusError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full border-red-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <CardTitle className="text-2xl">Verification Failed</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              We couldn't verify your payment. Please contact support if you were charged.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => navigate({ to: '/cart' })}
              >
                Return to Cart
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                onClick={() => navigate({ to: '/orders' })}
              >
                View Orders
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full border-green-200">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-500" />
            <CardTitle className="text-2xl text-green-700">Payment Successful!</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Your payment has been processed successfully and your order has been placed.
          </p>
          {orderId && (
            <p className="text-sm font-semibold text-amber-900">
              Order #{String(orderId)}
            </p>
          )}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => navigate({ to: '/' })}
            >
              Continue Shopping
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              onClick={() => orderId ? navigate({ to: '/orders/$orderId', params: { orderId: String(orderId) } }) : navigate({ to: '/orders' })}
            >
              View Order
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
