import { useNavigate } from '@tanstack/react-router';
import { useGetCart, useUpdateCartItem, useRemoveFromCart, useCreateCheckoutSession } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { ShoppingCart, Trash2, Plus, Minus, AlertCircle } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';
import { toast } from 'sonner';
import type { ShoppingItem } from '../../backend';

export default function CartPage() {
  const navigate = useNavigate();
  const { data: cart = [], isLoading, error, refetch } = useGetCart();
  const updateCartItem = useUpdateCartItem();
  const removeFromCart = useRemoveFromCart();
  const createCheckoutSession = useCreateCheckoutSession();

  const subtotal = cart.reduce((sum, item) => sum + Number(item.menuItem.price) * Number(item.quantity), 0);

  const handleUpdateQuantity = async (menuItemId: bigint, currentQuantity: bigint, delta: number) => {
    const newQuantity = Number(currentQuantity) + delta;
    if (newQuantity < 1) return;

    try {
      await updateCartItem.mutateAsync({ menuItemId, quantity: BigInt(newQuantity) });
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (itemId: bigint) => {
    try {
      await removeFromCart.mutateAsync(itemId);
      toast.success('Removed from cart');
    } catch (error) {
      toast.error('Failed to remove from cart');
    }
  };

  const handleProceedToPayment = async () => {
    try {
      const shoppingItems: ShoppingItem[] = cart.map((item) => ({
        productName: item.menuItem.name,
        productDescription: item.menuItem.description,
        priceInCents: item.menuItem.price * BigInt(100),
        quantity: item.quantity,
        currency: 'inr',
      }));

      const session = await createCheckoutSession.mutateAsync(shoppingItems);
      
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }

      sessionStorage.setItem('stripe_session_id', session.id);
      window.location.href = session.url;
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to initiate payment. Please try again.');
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold mb-2 text-amber-900">Unable to Load Cart</h2>
          <p className="text-muted-foreground mb-6">
            We couldn't load your cart. Please try again.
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
          <p className="text-muted-foreground">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some delicious parathas to get started</p>
        <Button onClick={() => navigate({ to: '/' })}>Browse Menu</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <ShoppingCart className="w-8 h-8 text-amber-700" />
        <h1 className="text-3xl font-bold text-amber-900">My Cart</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => {
            const imageUrl = getMenuItemImage(item.menuItem);
            return (
              <Card key={Number(item.menuItem.id)} className="border-amber-200">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={imageUrl}
                      alt={item.menuItem.name}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-amber-900">{item.menuItem.name}</h3>
                      <p className="text-lg font-bold text-amber-700 mt-1">{formatPrice(item.menuItem.price)}</p>
                      
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity, -1)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{String(item.quantity)}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleUpdateQuantity(item.menuItem.id, item.quantity, 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemove(item.menuItem.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-amber-200">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4 text-amber-900">Order Summary</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{formatPrice(BigInt(subtotal))}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-amber-900 pt-2 border-t">
                  <span>Total</span>
                  <span>{formatPrice(BigInt(subtotal))}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-6 pt-0">
              <Button
                className="w-full h-12 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                onClick={handleProceedToPayment}
                disabled={createCheckoutSession.isPending}
              >
                {createCheckoutSession.isPending ? 'Processing...' : 'Proceed to Payment'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
