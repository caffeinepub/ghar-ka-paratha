import { useState } from 'react';
import { useIsStripeConfigured, useSetStripeConfiguration } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, CreditCard, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { StripeConfiguration } from '../../backend';

export default function PaymentSetupPage() {
  const { data: isConfigured, isLoading } = useIsStripeConfigured();
  const setStripeConfiguration = useSetStripeConfiguration();
  
  const [secretKey, setSecretKey] = useState('');
  const [countries, setCountries] = useState('IN,US,GB,CA');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!secretKey.trim()) {
      toast.error('Please enter your Stripe secret key');
      return;
    }

    const allowedCountries = countries
      .split(',')
      .map(c => c.trim().toUpperCase())
      .filter(c => c.length === 2);

    if (allowedCountries.length === 0) {
      toast.error('Please enter at least one valid country code');
      return;
    }

    try {
      const config: StripeConfiguration = {
        secretKey: secretKey.trim(),
        allowedCountries,
      };

      await setStripeConfiguration.mutateAsync(config);
      toast.success('Stripe configuration saved successfully!');
      setSecretKey('');
    } catch (error: any) {
      console.error('Configuration error:', error);
      toast.error(error.message || 'Failed to save Stripe configuration');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading payment settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6" />
              <CardTitle className="text-2xl">Payment Configuration</CardTitle>
            </div>
            {isConfigured && (
              <Badge variant="default" className="bg-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Configured
              </Badge>
            )}
          </div>
          <CardDescription>
            Configure Stripe to accept online payments from customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isConfigured ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-4 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Stripe is configured</p>
                  <p className="text-sm text-green-700 mt-1">
                    Your customers can now make online payments through Stripe.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-3">Update Configuration</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You can update your Stripe configuration below if needed.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="secretKey">Stripe Secret Key</Label>
                    <Input
                      id="secretKey"
                      type="password"
                      placeholder="sk_test_..."
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Find this in your Stripe Dashboard under Developers → API keys
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="countries">Allowed Countries</Label>
                    <Input
                      id="countries"
                      type="text"
                      placeholder="IN,US,GB,CA"
                      value={countries}
                      onChange={(e) => setCountries(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Comma-separated 2-letter country codes (e.g., IN, US, GB)
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={setStripeConfiguration.isPending}
                    className="w-full"
                  >
                    {setStripeConfiguration.isPending ? 'Updating...' : 'Update Configuration'}
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-amber-900">Stripe not configured</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Configure Stripe to enable online payments for your customers.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="secretKey">Stripe Secret Key *</Label>
                  <Input
                    id="secretKey"
                    type="password"
                    placeholder="sk_test_..."
                    value={secretKey}
                    onChange={(e) => setSecretKey(e.target.value)}
                    required
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Find this in your Stripe Dashboard under Developers → API keys
                  </p>
                </div>

                <div>
                  <Label htmlFor="countries">Allowed Countries *</Label>
                  <Input
                    id="countries"
                    type="text"
                    placeholder="IN,US,GB,CA"
                    value={countries}
                    onChange={(e) => setCountries(e.target.value)}
                    required
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Comma-separated 2-letter country codes (e.g., IN, US, GB)
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={setStripeConfiguration.isPending}
                  className="w-full"
                >
                  {setStripeConfiguration.isPending ? 'Saving...' : 'Save Configuration'}
                </Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
