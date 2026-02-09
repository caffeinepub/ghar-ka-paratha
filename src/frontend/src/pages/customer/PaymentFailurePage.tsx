import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetStripeSessionStatus } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { XCircle, AlertCircle } from 'lucide-react';

export default function PaymentFailurePage() {
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState<string>('');
  const { data: sessionStatus } = useGetStripeSessionStatus(sessionId);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const sessionIdFromUrl = urlParams.get('session_id');
    const sessionIdFromStorage = sessionStorage.getItem('stripe_session_id');
    
    const finalSessionId = sessionIdFromUrl || sessionIdFromStorage || '';
    if (finalSessionId) {
      setSessionId(finalSessionId);
    }
  }, []);

  const getErrorMessage = () => {
    if (sessionStatus?.__kind__ === 'failed') {
      return sessionStatus.failed.error || 'Payment was cancelled or failed.';
    }
    return 'Payment was cancelled or failed.';
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full border-orange-200">
        <CardHeader>
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8 text-orange-500" />
            <CardTitle className="text-2xl text-orange-700">Payment Cancelled</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-orange-900">
              {getErrorMessage()}
            </p>
          </div>
          <p className="text-muted-foreground">
            Your cart items are still saved. You can try again when you're ready.
          </p>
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
              onClick={() => navigate({ to: '/cart' })}
            >
              Return to Cart
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
